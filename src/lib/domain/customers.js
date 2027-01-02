import { billing } from "./finance.js";
import { readCheck } from "./unitCheck.js";
import { LATE_GRACE_HOURS } from "./lateFee.js";
import { normalizeWhatsAppNumber } from "../utils/whatsapp.js";

export const STATUS_LABEL = { blacklist: "Blacklist", bermasalah: "Riwayat buruk", lama: "Pelanggan lama", baru: "Pelanggan baru" };
const ORDER = ["blacklist", "bermasalah", "lama", "baru"];

export const phoneKey = (value) => normalizeWhatsAppNumber(value) || String(value || "");
const toTime = (value) => Date.parse(`${String(value).replace(" ", "T")}+07:00`);
export const isRental = (b) => Boolean(b.picked_up_at) || b.booking_status === "Completed";

// Masalah yang terbaca sendiri dari data sewa, tanpa perlu diinput.
export function rentalIssues(b, payments = [], extras = []) {
  if (!isRental(b)) return [];
  const issues = [];
  if (readCheck(b.damage_note || "").status === "rusak") issues.push("merusak unit");
  if (b.returned_at && toTime(b.returned_at) - toTime(`${b.end_date} ${b.end_time || "08:00"}`) > LATE_GRACE_HOURS * 3600000) issues.push("terlambat kembali");
  // Sewa yang masih berjalan wajar belum lunas.
  if (b.booking_status === "Completed" && billing(b, payments, extras).due > 0) issues.push("belum lunas");
  return issues;
}

export function customerStatus({ flags = [], issues = 0, rentals = 0 }) {
  const active = flags.filter((f) => !f.resolved_at);
  if (active.some((f) => f.level === "blacklist")) return "blacklist";
  if (active.length || issues) return "bermasalah";
  return rentals ? "lama" : "baru";
}

// Satu orang = satu NIK. Sewa tanpa NIK digabung lewat nomor HP hanya bila nomor itu milik tepat satu NIK.
export function customerList({ bookings = [], payments = [], extras = [], flags = [] }) {
  const owners = new Map();
  for (const row of [...bookings, ...flags]) {
    if (!row.nik || !row.phone_number) continue;
    const key = phoneKey(row.phone_number);
    owners.set(key, (owners.get(key) || new Set()).add(row.nik));
  }
  const people = new Map();
  const person = (row) => {
    const phone = phoneKey(row.phone_number);
    const only = owners.get(phone)?.size === 1 ? [...owners.get(phone)][0] : "";
    const nik = row.nik || only;
    const key = nik || `hp:${phone}`;
    if (!people.has(key)) people.set(key, { key, nik, name: "", phone: "", last: "", rentals: 0, issues: [], flags: [] });
    return people.get(key);
  };
  for (const b of [...bookings].filter(isRental).sort((a, b) => String(a.start_date).localeCompare(String(b.start_date)))) {
    const p = person(b);
    Object.assign(p, { name: b.customer_name, phone: b.phone_number, last: b.start_date });
    p.rentals += 1;
    const found = rentalIssues(b, payments, extras);
    if (found.length) p.issues.push(`${b.booking_id}: ${found.join(", ")}`);
  }
  for (const f of flags) {
    const p = person(f);
    p.name ||= f.name;
    p.phone ||= f.phone_number;
    p.flags.push(f);
  }
  return [...people.values()]
    .map((p) => ({ ...p, status: customerStatus({ flags: p.flags, issues: p.issues.length, rentals: p.rentals }) }))
    .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || b.last.localeCompare(a.last));
}

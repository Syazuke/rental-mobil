// Buku besar berbasis kas. Fungsi murni supaya bisa diuji tanpa database.
import { billing, cashSign, NON_CASH } from "@/lib/domain/finance";
import { depositHeld } from "@/lib/domain/guards";
import { durationLabel } from "@/lib/domain/rental";

const rp = (n) => (n < 0 ? "-" : "") + Math.abs(n).toLocaleString("id-ID");
const total = (list) => list.reduce((n, e) => n + e.in - e.out, 0);

export function periodRange(mode, date) {
  const month = date.slice(0, 7);
  const day = Number(date.slice(8));
  const [y, m] = month.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const iso = (d) => `${month}-${String(d).padStart(2, "0")}`;
  if (mode === "Harian") return [date, date];
  if (mode === "Bulanan") return [iso(1), iso(last)];
  const start = Math.floor((day - 1) / 7) * 7 + 1;
  return [iso(start), iso(Math.min(start + 6, last))];
}

export function buildLedger({ rows, bookings = [], units = [], extras = [], from, to }) {
  const live = rows.filter((r) => !r.cancel_reason && !NON_CASH.includes(r.category) && r.trx_date <= to)
    .sort((a, b) => a.trx_date.localeCompare(b.trx_date) || a.id - b.id);
  const entry = (r) => {
    const b = bookings.find((x) => x.booking_id === r.booking_id);
    const unit = units.find((u) => u.unit_id === b?.unit_id)?.unit_name || "";
    const value = cashSign(r.category) * r.amount;
    const label = b ? [b.customer_name, unit, b.plate_number, durationLabel(b)].filter(Boolean).join(", ") : r.description || r.category;
    return { ...r, unit, label, in: Math.max(0, value), out: Math.max(0, -value) };
  };
  const all = live.map(entry);
  const isOpening = (e) => e.trx_date < from || e.category === "Saldo Awal";
  const opening = total(all.filter(isOpening));
  let balance = opening;
  const entries = all.filter((e) => !isOpening(e)).map((e) => ({ ...e, balance: (balance += e.in - e.out) }));

  const group = (key) => [...entries.reduce((map, e) => {
    const g = map.get(e[key]) || { name: e[key], in: 0, out: 0, entries: [] };
    g.in += e.in; g.out += e.out; g.entries.push(e);
    return map.set(e[key], g);
  }, new Map()).values()];

  return {
    from, to, opening, entries, closing: balance,
    in: entries.reduce((n, e) => n + e.in, 0),
    out: entries.reduce((n, e) => n + e.out, 0),
    cash: total(all.filter((e) => e.method === "Tunai")),
    bank: total(all.filter((e) => e.method === "Transfer")),
    accounts: group("category"),
    days: group("trx_date").map((d) => ({ ...d, balance: d.entries.at(-1).balance })),
    units: group("unit").filter((u) => u.name),
    cancelled: rows.filter((r) => r.cancel_reason && r.trx_date >= from && r.trx_date <= to),
    deposit: depositHeld(all),
    // Piutang adalah posisi saat ini, bukan posisi akhir periode.
    receivables: bookings.map((b) => ({ ...b, ...billing(b, rows, extras) })).filter((b) => b.due > 0),
  };
}

// Teks bergaya buku "Laporan Kendaraan", siap disalin ke WhatsApp. Jumlah dan saldo hanya untuk owner.
export function reportText(l, owner) {
  const daily = l.from === l.to;
  const lines = [`*LAPORAN KENDARAAN ${daily ? l.from : `${l.from} s/d ${l.to}`}*`];
  const list = (title, items, key) => {
    if (items.length) lines.push("", title, ...items.map((e) => `- ${e.category === "DP" || e.category === "Pelunasan" ? "" : `${e.category}: `}${e.label}: ${rp(e[key])}`));
  };
  const income = l.entries.filter((e) => e.in);
  if (daily) {
    list("TF", income.filter((e) => e.method === "Transfer"), "in");
    list("Cash", income.filter((e) => e.method === "Tunai"), "in");
    list("Pengeluaran", l.entries.filter((e) => e.out), "out");
  } else if (!owner) {
    for (const d of l.days) list(d.name, d.entries.map((e) => ({ ...e, value: e.in || -e.out })), "value");
  } else {
    lines.push("", ...l.days.map((d) => `${d.name}: masuk ${rp(d.in)}, keluar ${rp(d.out)}`));
  }
  if (owner) lines.push("", `Pemasukan TF: ${rp(income.filter((e) => e.method === "Transfer").reduce((n, e) => n + e.in, 0))}`,
    `Pemasukan Cash: ${rp(income.filter((e) => e.method === "Tunai").reduce((n, e) => n + e.in, 0))}`,
    `Jumlah pemasukan: ${rp(l.in)}`, `Jumlah pengeluaran: ${rp(l.out)}`);
  if (owner) lines.push(`Saldo sebelumnya: ${rp(l.opening)}`, `*Saldo akhir: ${rp(l.closing)}*`, `(tunai ${rp(l.cash)}, bank ${rp(l.bank)})`);
  return lines.join("\n");
}

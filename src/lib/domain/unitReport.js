import XLSX from "xlsx-js-style";
import { billing } from "./finance.js";
import { unitCash } from "./unitCash.js";

// Lama sewa menurut jadwal (jam).
export const bookingHours = (b) => {
  const at = (date, time) => Date.parse(`${date}T${time || "08:00"}:00+07:00`);
  return Math.max(0, (at(b.end_date, b.end_time) - at(b.start_date, b.start_time)) / 3600000 || 0);
};
export const toDays = (hours) => Math.round((hours / 24) * 10) / 10;

// Pendapatan = nilai tagihan sewa yang mulai di periode. Pemasukan = uang menurut tanggal transaksi.
export function unitReport({ units, bookings, rows, extras = [], first, last }) {
  const rented = bookings.filter((b) => ["Confirmed", "Completed"].includes(b.booking_status)
    && b.start_date.slice(0, 7) >= first && b.start_date.slice(0, 7) <= last);
  const repeated = (name) => units.filter((u) => u.unit_name === name).length > 1;
  const summary = [];
  const detail = [];
  const cash = [];
  for (const unit of units) {
    const name = repeated(unit.unit_name) ? `${unit.unit_name} (${unit.unit_id})` : unit.unit_name;
    const total = { name, count: 0, hours: 0, rent: 0, extra: 0, billed: 0, due: 0 };
    for (const b of rented.filter((x) => x.unit_id === unit.unit_id)) {
      const bill = billing(b, rows, extras);
      const hours = bookingHours(b);
      total.count += 1;
      total.hours += hours;
      total.rent += Number(b.estimated_price) || 0;
      total.extra += bill.extra;
      total.billed += bill.total;
      total.due += bill.due;
      detail.push({ name, code: b.booking_id, renter: b.customer_name, plate: b.plate_number || "", start: b.start_date, end: b.end_date, hours, rent: Number(b.estimated_price) || 0, extra: bill.extra, billed: bill.total, paid: bill.paid, due: bill.due });
    }
    const money = unitCash({ unit, bookings, rows, first, last });
    if (!unit.active && !total.count && !money.rows.length) continue;
    summary.push({ ...total, income: money.income, expense: money.expense, net: money.net });
    cash.push(...money.rows.map((r) => ({ ...r, name })));
  }
  summary.sort((a, b) => b.hours - a.hours || b.count - a.count || a.name.localeCompare(b.name));
  detail.sort((a, b) => a.name.localeCompare(b.name) || a.start.localeCompare(b.start));
  cash.sort((a, b) => a.name.localeCompare(b.name) || a.trx_date.localeCompare(b.trx_date));
  return { summary, detail, cash };
}

const MONEY = "#,##0;(#,##0);-";
const money = (v) => ({ t: "n", v, z: MONEY });
const head = (list) => list.map((v) => ({ t: "s", v, s: { font: { bold: true, color: { rgb: "FFFFFF" } }, fill: { fgColor: { rgb: "17365D" } } } }));

function addSheet(wb, name, title, columns, data, totals = []) {
  const table = [[{ t: "s", v: title, s: { font: { sz: 14, bold: true } } }], [], head(columns.map((c) => c[0]))];
  for (const item of data) table.push(columns.map(([, get, , isMoney]) => (isMoney ? money(get(item)) : get(item))));
  const end = table.length;
  if (data.length && totals.length) {
    table.push(columns.map(([label, get, , isMoney], i) => {
      if (i === 0) return "TOTAL";
      if (!totals.includes(label)) return "";
      const col = XLSX.utils.encode_col(i);
      const v = data.reduce((sum, item) => sum + get(item), 0);
      return { t: "n", v, f: `SUM(${col}4:${col}${end})`, ...(isMoney && { z: MONEY }) };
    }));
  }
  const ws = XLSX.utils.aoa_to_sheet(table);
  ws["!cols"] = columns.map((c) => ({ wch: c[2] }));
  ws["!autofilter"] = { ref: `A3:${XLSX.utils.encode_col(columns.length - 1)}${end}` };
  XLSX.utils.book_append_sheet(wb, ws, name);
}

export function buildUnitWorkbook(data) {
  const { summary, detail, cash } = unitReport(data);
  const period = data.first === data.last ? data.first : `${data.first} s/d ${data.last}`;
  const title = (text) => `${text} · ${data.businessName} · ${period}`;
  const wb = XLSX.utils.book_new();
  addSheet(wb, "Per_Unit", title("Rekap per Unit"), [
    ["Unit", (r) => r.name, 28], ["Jumlah Sewa", (r) => r.count, 13], ["Lama Sewa (hari)", (r) => r.hours / 24, 17],
    ["Harga Sewa", (r) => r.rent, 15, true], ["Denda / Tambahan", (r) => r.extra, 18, true], ["Pendapatan (Tagihan)", (r) => r.billed, 21, true], ["Sisa Tagihan", (r) => r.due, 15, true],
    ["Pemasukan (Uang Diterima)", (r) => r.income, 25, true], ["Pengeluaran Unit", (r) => r.expense, 18, true], ["Selisih Kas", (r) => r.net, 15, true],
  ], summary, ["Jumlah Sewa", "Lama Sewa (hari)", "Harga Sewa", "Denda / Tambahan", "Pendapatan (Tagihan)", "Sisa Tagihan", "Pemasukan (Uang Diterima)", "Pengeluaran Unit", "Selisih Kas"]);
  addSheet(wb, "Detail_Sewa", title("Detail Pendapatan per Sewa"), [
    ["Unit", (r) => r.name, 28], ["Kode", (r) => r.code, 14], ["Penyewa", (r) => r.renter, 24], ["Plat", (r) => r.plate, 12],
    ["Mulai", (r) => r.start, 12], ["Selesai", (r) => r.end, 12], ["Lama (hari)", (r) => r.hours / 24, 12],
    ["Harga Sewa", (r) => r.rent, 15, true], ["Denda / Tambahan", (r) => r.extra, 18, true], ["Total Tagihan", (r) => r.billed, 15, true], ["Dibayar", (r) => r.paid, 15, true], ["Sisa", (r) => r.due, 15, true],
  ], detail, ["Lama (hari)", "Harga Sewa", "Denda / Tambahan", "Total Tagihan", "Dibayar", "Sisa"]);
  addSheet(wb, "Transaksi_Unit", title("Pemasukan dan Pengeluaran per Unit"), [
    ["Unit", (r) => r.name, 28], ["Tanggal", (r) => r.trx_date, 12], ["Kategori", (r) => r.category, 24], ["Kode Booking", (r) => r.booking_id || "", 14],
    ["Plat", (r) => r.plate, 12], ["Keterangan", (r) => r.description || "", 32], ["Metode", (r) => r.method || "", 10],
    ["Masuk (+) / Keluar (-)", (r) => r.value, 22, true], ["Diinput Oleh", (r) => r.created_by || "", 16],
  ], cash, ["Masuk (+) / Keluar (-)"]);
  return wb;
}

export const downloadUnitReport = (data) =>
  XLSX.writeFile(buildUnitWorkbook(data), `Pendapatan_per_Unit_${data.first}${data.first === data.last ? "" : `_${data.last}`}.xlsx`);

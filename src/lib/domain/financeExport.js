import XLSX from "xlsx-js-style";
import { billing, cashSign, EXPENSES, OLD_DP, payTotal, periodsOf, INCOME as INC, REFUNDS as REF, OTHER_IN, OTHER_OUT as OOUT } from "./finance.js";
import { canSeePayroll, hasFullAccess } from "./roles.js";
import { renterCells } from "./renterExport.js";
import { addTripSheets } from "./tripSheets.js";

const OIN = OTHER_IN.filter((c) => c !== "Saldo Awal");
const MONEY = "#,##0;(#,##0);-";

const inputBy = (rows) => [...new Set(rows.map((r) => r.created_by).filter(Boolean))].join(", ");
const column = (i) => XLSX.utils.encode_col(i);
const serial = (d) => Date.parse(d) / 86400000 + 25569;
const day = (d) => ({ t: "n", v: serial(d), z: "dd/mm/yyyy" });
const num = (v, f) => (f ? { t: "n", v, f, z: MONEY } : { t: "n", v, z: MONEY });
const title = (v) => ({ t: "s", v, s: { font: { name: "Arial", sz: 15, bold: true, color: { rgb: "0F4C4C" } } } });
const head = (list) => list.map((v) => ({ t: "s", v, s: { font: { bold: true, color: { rgb: "FFFFFF" } }, fill: { fgColor: { rgb: "17365D" } } } }));

function sheet(rows, widths) {
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws["!cols"] = widths.map((wch) => ({ wch }));
  return ws;
}

export function buildFinanceWorkbook({ role, rows: allRows, bookings, month, businessName, extras = [], payroll = [], renters = [], units = [] }) {
  const owner = hasFullAccess(role);
  const salary = canSeePayroll(role);
  if (!salary) businessName = `${businessName} (belum termasuk gaji)`;
  const rows = salary ? allRows : allRows.filter((r) => r.category !== "Gaji");
  const [y, m] = month.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const date = (d) => `${month}-${String(d).padStart(2, "0")}`;
  const list = rows.filter((r) => r.trx_date.slice(0, 7) <= month);
  const end = Math.max(list.length + 4, 500);
  const col = (c) => `Transaksi!$${c}$5:$${c}$${end}`;
  const active = list.filter((r) => !r.cancel_reason);

  const trx = [[title("Buku Transaksi")], [businessName], [], head(["No.", "Tanggal", "Kategori", "Kode Booking", "Keterangan", "Metode", "Masuk", "Keluar", "Tanpa Uang", "Diinput Oleh", "Status", "Alasan Batal", "Waktu Input", "Dibatalkan Oleh"])];
  for (const r of list) {
    const sign = cashSign(r.category);
    trx.push([`TR-${String(r.id).padStart(3, "0")}`, day(r.trx_date), r.category, r.booking_id || "", r.description, r.method, sign > 0 ? num(r.amount) : "", sign < 0 ? num(r.amount) : "", sign === 0 ? num(r.amount) : "", r.created_by, r.cancel_reason ? "Batal" : "Aktif", r.cancel_reason || "", r.created_at ? String(r.created_at) : "", r.cancelled_by || ""]);
  }

  const part = (c, cat, extra) => `SUMIFS(${col(c)},${col("K")},"Aktif",${col("C")},"${cat}"${extra})`;
  const total = (c, cats, extra) => cats.map((cat) => part(c, cat, extra)).join("+");
  const value = (cats, from, to) => active.filter((r) => cats.includes(r.category) && r.trx_date >= from && r.trx_date <= to).reduce((a, r) => a + r.amount, 0);

  const periods = [["Bulanan", 1, last], ...[1, 8, 15, 22, 29].filter((d) => d <= last).map((d, i) => [`Minggu ${i + 1}`, d, Math.min(d + 6, last)]), ...periodsOf(list, month).Harian.map(([d]) => [`Harian ${d}`, Number(d), Number(d)])];
  const rekap = [[title("Rekap Bulanan, Mingguan, dan Harian")], [businessName], [], head(["Periode", "Dari", "Sampai", "Pendapatan", ...EXPENSES, "Total Pengeluaran", "Laba / Rugi", "Di Luar Laba", "Perubahan Saldo"])];
  const stats = periods.map(([label, a, b], i) => {
    const n = i + 5;
    const [from, to] = [date(a), date(b)];
    const range = `,${col("B")},">="&B${n},${col("B")},"<"&C${n}+1`;
    const income = value(INC, from, to) - value(REF, from, to);
    const exp = EXPENSES.map((c) => value([c], from, to));
    const spent = exp.reduce((x, v) => x + v, 0);
    const other = value(OIN, from, to) - value(OOUT, from, to);
    rekap.push([label, day(from), day(to),
      num(income, `(${total("G", INC, range)})-(${total("H", REF, range)})`),
      ...EXPENSES.map((c, k) => num(exp[k], part("H", c, range))),
      num(spent, `SUM(E${n}:${column(3 + EXPENSES.length)}${n})`), num(income - spent, `D${n}-${column(4 + EXPENSES.length)}${n}`),
      num(other, `(${total("G", OIN, range)})-(${total("H", OOUT, range)})`),
      num(income - spent + other, `${column(5 + EXPENSES.length)}${n}+${column(6 + EXPENSES.length)}${n}`)]);
    return { income, exp, spent, other };
  });

  const s = stats[0];
  const signed = (r) => cashSign(r.category) * r.amount;
  const isOpening = (r) => r.trx_date < date(1) || r.category === "Saldo Awal";
  const opening = (method) => active.filter((r) => isOpening(r) && (!method || (r.method === "Tunai") === (method === "Tunai"))).reduce((a, r) => a + signed(r), 0);

  const books = [[title("Buku Besar")], [businessName], []];
  const closing = {};
  for (const [name, method] of [["Kas Tunai", "Tunai"], ["Bank", "Transfer"]]) {
    books.push([name], head(["Tanggal", "No.", "Keterangan", "Debit", "Kredit", "Saldo", "Diinput Oleh"]));
    let balance = opening(method);
    books.push([day(date(1)), "Awal", "Saldo awal", num(balance), "", num(balance, `D${books.length + 1}`)]);
    for (const r of active.filter((x) => x.method === method && !isOpening(x))) {
      const n = books.length + 1;
      balance += signed(r);
      books.push([day(r.trx_date), `TR-${String(r.id).padStart(3, "0")}`, r.description || r.category, signed(r) > 0 ? num(r.amount) : "", signed(r) < 0 ? num(r.amount) : "", num(balance, `F${n - 1}+N(D${n})-N(E${n})`), r.created_by || ""]);
    }
    closing[method] = { value: balance, ref: `Buku_Besar!F${books.length}` };
    books.push([]);
  }

  const profit = s.income - s.spent;
  const summary = [[title("Ringkasan Keuangan")], [`${businessName} · ${month}`], [], head(["Saldo", "Jumlah"]),
    ["Saldo awal", num(opening())],
    ["Selisih kas operasional", num(profit, "B" + (15 + EXPENSES.length))],
    ["Di luar laba (jaminan dan owner)", num(s.other, `Rekap!${column(6 + EXPENSES.length)}5`)],
    ["SALDO AKHIR (tunai + bank)", num(opening() + profit + s.other, "B5+B6+B7")],
    ["di antaranya tunai", num(closing.Tunai.value, closing.Tunai.ref)],
    ["di antaranya bank", num(closing.Transfer.value, closing.Transfer.ref)],
    [], head(["Arus Kas Operasional", "Jumlah"]),
    ["Pendapatan sewa", num(s.income, "Rekap!D5")],
    ...EXPENSES.map((c, i) => [`Beban ${c}`, num(s.exp[i], `Rekap!${column(4 + i)}5`)]),
    ["Total pengeluaran", num(s.spent, `Rekap!${column(4 + EXPENSES.length)}5`)],
    ["SELISIH KAS OPERASIONAL", num(profit, `B13-B${14 + EXPENSES.length}`)]];

  // Urutan: identitas, jadwal, tagihan, rekanan, pemeriksaan, lalu data pribadi (khusus owner) di paling kanan.
  const STATUS = { Pending: "Menunggu Konfirmasi", Confirmed: "Dikonfirmasi", Completed: "Dikembalikan", Cancelled: "Dibatalkan", Rejected: "Ditolak" };
  const renterOf = new Map(renters.map((r) => [r.booking_id, r]));
  const unitName = new Map(units.map((u) => [u.unit_id, u.unit_name]));
  const cols = [
    ["kode", "Kode", 14], ["penyewa", "Penyewa", 24], ...(owner ? [["nik", "NIK", 19], ["ktp", "Alamat KTP", 34], ["tinggal", "Alamat Tinggal", 34], ["hp", "No. HP", 15]] : []),
    ["unit", "Unit", 26], ...(owner ? [["plat", "Plat", 12]] : []),
    ["mulai", "Mulai", 12], ["selesai", "Selesai", 12], ["status", "Status", 20], ["bayar", "Keterangan Bayar", 22],
    ["total", "Total Tagihan", 14], ["dibayar", "Dibayar", 14], ["sisa", "Sisa", 14],
    ["harga", "Harga Sewa", 14], ["denda", "Denda / Tambahan", 16],
    ["tarif", "Tarif Rekanan", 14], ["utang", "Utang Rekanan", 14],
    ...(owner ? [["cek", "Cek Unit", 30], ["riwayat", "Riwayat Merusak", 20]] : []),
    ["catatan", "Catatan", 36], ["input", "Pembayaran Diinput Oleh", 24],
  ];
  const at = Object.fromEntries(cols.map(([key], i) => [key, column(i)]));
  const orders = [[title("Pesanan dan Tagihan")], [businessName], [], head(cols.map((c) => c[1]))];
  const sums = {};
  for (const b of [...bookings].sort((x, y) => String(x.start_date).localeCompare(String(y.start_date)) || String(x.booking_id).localeCompare(String(y.booking_id)))) {
    const n = orders.length + 1;
    const bill = billing(b, list, extras);
    const ref = (key) => `${at[key]}${n}`;
    const match = `,${col("D")},${ref("kode")}`;
    const is = (status) => `${ref("status")}="${STATUS[status]}"`;
    const closed = b.booking_status === "Cancelled" || b.booking_status === "Rejected";
    const [nik, tinggal, ktp, hp, plat, cek, riwayat] = renterCells(renterOf.get(b.booking_id));
    const payState = closed ? (bill.paid > 0 ? "Batal, uang ditahan" : "-") : b.booking_status === "Pending" ? "Belum dikonfirmasi" : bill.due > 0 ? "Belum lunas" : "Lunas";
    for (const [key, v] of Object.entries({ harga: Number(b.estimated_price) || 0, denda: bill.extra, total: bill.total, dibayar: bill.paid, sisa: bill.due, tarif: bill.partnerCost, utang: bill.owed })) sums[key] = (sums[key] || 0) + v;
    const cell = {
      kode: b.booking_id, penyewa: b.customer_name, unit: unitName.get(b.unit_id) || b.unit_id, plat,
      mulai: day(b.start_date), selesai: day(b.end_date), status: STATUS[b.booking_status] || b.booking_status,
      harga: num(Number(b.estimated_price) || 0), denda: num(bill.extra),
      total: num(bill.total, `IF(OR(${is("Confirmed")},${is("Completed")}),${ref("harga")}+${ref("denda")},IF(${is("Pending")},0,${ref("dibayar")}))`),
      dibayar: num(bill.paid, `${total("G", INC, match)}+${part("I", OLD_DP, match)}-(${total("H", REF, match)})`),
      sisa: num(bill.due, `MAX(0,${ref("total")}-${ref("dibayar")})`),
      bayar: { t: "s", v: payState, f: `IF(OR(${is("Cancelled")},${is("Rejected")}),IF(${ref("dibayar")}>0,"Batal, uang ditahan","-"),IF(${is("Pending")},"Belum dikonfirmasi",IF(${ref("sisa")}>0,"Belum lunas","Lunas")))` },
      tarif: num(bill.partnerCost),
      utang: num(bill.owed, `IF(OR(${is("Cancelled")},${is("Rejected")}),0,MAX(0,${ref("tarif")}-${part("H", "Sewa unit rekanan", match)}))`),
      cek, riwayat, catatan: bill.note, input: inputBy(active.filter((r) => r.booking_id === b.booking_id)), nik, hp, tinggal, ktp,
    };
    orders.push(cols.map(([key]) => cell[key]));
  }
  const lastOrder = orders.length;
  if (lastOrder > 4) orders.push(cols.map(([key]) => (key === "kode" ? "TOTAL" : key in sums ? num(sums[key], `SUM(${at[key]}5:${at[key]}${lastOrder})`) : "")));

  const pay = [[title("Penggajian")], [businessName], [], head(["Nama", "Gaji", "Tunjangan", "Bonus", "Potongan", "Total", "Status", "Tanggal Bayar", "Honor Jalan", "Diinput Oleh", "Dibayar Oleh"])];
  for (const p of payroll.filter((x) => x.period === month)) {
    const n = pay.length + 1;
    const trxRow = active.find((r) => r.id === p.trx_id);
    pay.push([p.name, num(p.salary), num(p.allowance), num(p.bonus), num(p.deduction), num(payTotal(p), `B${n}+C${n}+D${n}-E${n}+I${n}`), trxRow ? "Dibayar" : "Menunggu", trxRow ? day(trxRow.trx_date) : "", num(p.driver_pay || 0), p.input_by || "", trxRow?.created_by || ""]);
  }

  const wb = XLSX.utils.book_new();
  const add = (name, data, widths) => XLSX.utils.book_append_sheet(wb, sheet(data, widths), name);
  if (owner) add("Ringkasan", summary, [34, 18]);
  add("Transaksi", trx, [10, 12, 24, 14, 30, 10, 14, 14, 20, 16, 8, 24, 20, 18]);
  add("Pesanan", orders, cols.map((c) => c[2]));
  wb.Sheets.Pesanan["!autofilter"] = { ref: `A4:${column(cols.length - 1)}${lastOrder}` };
  if (salary) add("Gaji", pay, [22, 14, 14, 14, 14, 14, 12, 14, 14, 16, 16]);
  if (owner) {
    add("Rekap", rekap, [12, 12, 12, ...Array(EXPENSES.length + 5).fill(18)]);
    add("Buku_Besar", books, [12, 10, 32, 14, 14, 14, 16]);
  }
  return wb;
}

export async function downloadFinanceReport(data) {
  const res = await fetch(`/api/admin/trips?month=${data.month}`, { cache: "no-store" });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || "Gagal mengambil data laporan mobil.");
  const wb = addTripSheets(buildFinanceWorkbook(data), { ...body, month: data.month, businessName: data.businessName });
  XLSX.writeFile(wb, `${hasFullAccess(data.role) ? "Keuangan" : "Transaksi_Pesanan"}_${data.month}.xlsx`);
}

// Laporan booking: lembar Pesanan yang sama persis. Lembar Transaksi ikut karena dirujuk rumusnya.
export function downloadOrderReport(data) {
  const wb = buildFinanceWorkbook(data);
  wb.SheetNames = ["Pesanan", "Transaksi"];
  XLSX.writeFile(wb, `Laporan_Booking_${data.month}.xlsx`);
}
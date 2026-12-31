import XLSX from "xlsx-js-style";
import { billing, cashSign, EXPENSES, OLD_DP, payTotal, periodsOf, INCOME as INC, REFUNDS as REF, OTHER_IN, OTHER_OUT as OOUT } from "./finance.js";
import { RENTER_HEAD, RENTER_WIDTHS, renterCells } from "./renterExport.js";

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

export function buildFinanceWorkbook({ role, rows: allRows, bookings, month, businessName, extras = [], payroll = [], renters = [] }) {
  const owner = role === "owner";
  const rows = owner ? allRows : allRows.filter((r) => r.category !== "Gaji");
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

  const orders = [[title("Pesanan dan Tagihan")], [businessName], [], head(["Kode", "Penyewa", "Unit", "Status", "Mulai", "Selesai", "Harga", "Total Tagihan", "Dibayar", "Sisa", "Denda / Tambahan", "Tarif Rekanan", "Utang Rekanan", "Catatan", "Pembayaran Diinput Oleh", ...(owner ? RENTER_HEAD : [])])];
  const renterOf = new Map(renters.map((r) => [r.booking_id, r]));
  for (const b of bookings) {
    const n = orders.length + 1;
    const bill = billing(b, list, extras);
    const match = `,${col("D")},A${n}`;
    orders.push([b.booking_id, b.customer_name, b.unit_id, b.booking_status, day(b.start_date), day(b.end_date), num(b.estimated_price),
      num(bill.total, `IF(OR(D${n}="Confirmed",D${n}="Completed"),G${n}+K${n},IF(D${n}="Pending",0,I${n}))`),
      num(bill.paid, `${total("G", INC, match)}+${part("I", OLD_DP, match)}-(${total("H", REF, match)})`),
      num(bill.due, `MAX(0,H${n}-I${n})`), num(bill.extra), num(bill.partnerCost), num(bill.owed, `IF(OR(D${n}="Cancelled",D${n}="Rejected"),0,MAX(0,L${n}-${part("H", "Sewa unit rekanan", match)}))`), bill.note, inputBy(active.filter((r) => r.booking_id === b.booking_id)), ...(owner ? renterCells(renterOf.get(b.booking_id)) : [])]);
  }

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
  add("Pesanan", orders, [14, 22, 10, 12, 12, 12, 14, 14, 14, 14, 16, 14, 14, 36, 24, ...(owner ? RENTER_WIDTHS : [])]);
  if (owner) {
    add("Gaji", pay, [22, 14, 14, 14, 14, 14, 12, 14, 14, 16, 16]);
    add("Rekap", rekap, [12, 12, 12, ...Array(EXPENSES.length + 5).fill(18)]);
    add("Buku_Besar", books, [12, 10, 32, 14, 14, 14, 16]);
  }
  return wb;
}

export const downloadFinanceReport = (data) => XLSX.writeFile(buildFinanceWorkbook(data), `${data.role === "owner" ? "Keuangan" : "Transaksi_Pesanan"}_${data.month}.xlsx`);

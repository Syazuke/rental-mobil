import { depreciation } from "./asset.js";

export const COA = {
  1101: "Kas Tunai", 1102: "Bank", 1103: "Piutang Sewa", 1201: "Kendaraan", 1202: "Akumulasi Penyusutan",
  2101: "Uang Muka Pelanggan", 2102: "Uang Jaminan Pelanggan", 2103: "Utang Rekanan", 2201: "Utang Pembiayaan Kendaraan",
  3101: "Setoran Modal Owner", 3102: "Pengambilan Owner", 3103: "Ekuitas Saldo Awal",
  4101: "Pendapatan Sewa", 4102: "Pendapatan Denda dan Tambahan", 4103: "Pendapatan Uang Muka Hangus",
  5101: "Beban BBM", 5102: "Beban Cuci", 5103: "Beban Servis", 5104: "Beban Sewa Unit Rekanan", 5105: "Beban Gaji",
  5106: "Beban Pajak dan STNK", 5107: "Beban Asuransi", 5108: "Beban Sewa Kantor", 5109: "Beban Listrik dan Internet",
  5110: "Beban Iklan", 5111: "Beban Perlengkapan", 5112: "Beban Bunga Angsuran", 5113: "Beban Lain-lain", 5114: "Beban Penyusutan",
};

const EXPENSE = { BBM: 5101, Cuci: 5102, Servis: 5103, Gaji: 5105, "Pajak & STNK": 5106, Asuransi: 5107, "Sewa Kantor": 5108, "Listrik & Internet": 5109, Iklan: 5110, Perlengkapan: 5111, "Bunga Angsuran": 5112, "Lain-lain": 5113 };
const FUNDING = ["Setoran Owner", "Ambil Owner", "Angsuran Kendaraan"];
const RECEIPTS = ["DP", "Pelunasan"];
const REFUNDS = ["Pengembalian DP", "Pengembalian Lebih Bayar"];

export function buildJournal({ rows, bookings = [], extras = [], assets = [], until = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }).slice(0, 7) }) {
  const events = rows.filter((r) => !r.cancel_reason).map((r) => ({ date: r.trx_date, order: 1, id: r.id, row: r }));
  for (const b of bookings) {
    if (b.booking_status === "Completed") events.push({ date: b.returned_at?.slice(0, 10) || b.end_date, order: 0, id: 0, booking: b });
  }
  events.sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order || a.id - b.id);

  const advance = new Map();
  const receivable = new Map();
  const get = (map, key) => map.get(key) || 0;
  const journal = [];
  const post = (date, memo, ref, flow, lines) => {
    const used = lines.filter(([, debit, credit]) => debit || credit).map(([account, debit, credit]) => ({ account, debit, credit }));
    if (used.length) journal.push({ date, memo, ref, flow, lines: used });
  };

  for (const { date, row: r, booking: b } of events) {
    if (b) {
      const key = b.booking_id;
      const extra = extras.find((e) => e.booking_id === key);
      const price = Number(b.estimated_price) || 0;
      const added = Number(extra?.extra) || 0;
      const total = price + added;
      const used = Math.min(get(advance, key), total);
      advance.set(key, get(advance, key) - used);
      receivable.set(key, get(receivable, key) + total - used);
      post(date, "Sewa selesai", key, null, [[2101, used, 0], [1103, total - used, 0], [4101, 0, price], [4102, 0, added]]);
      const partner = Number(extra?.partner_cost) || 0;
      post(date, "Biaya unit rekanan", key, null, [[5104, partner, 0], [2103, 0, partner]]);
      continue;
    }

    const n = Number(r.amount);
    const cash = r.method === "Tunai" ? 1101 : 1102;
    const key = r.booking_id;
    const ref = key || `TR-${r.id}`;
    const flow = r.category === "Saldo Awal" ? "awal" : r.category === "Beli Kendaraan" ? "investasi" : FUNDING.includes(r.category) ? "pendanaan" : "operasi";
    const into = (account) => [[cash, n, 0], [account, 0, n]];
    const outOf = (account) => [[account, n, 0], [cash, 0, n]];
    let lines;

    if (RECEIPTS.includes(r.category) || r.category === "DP Sebelum Sistem") {
      const settled = Math.min(get(receivable, key), n);
      receivable.set(key, get(receivable, key) - settled);
      advance.set(key, get(advance, key) + n - settled);
      lines = [[r.category === "DP Sebelum Sistem" ? 3103 : cash, n, 0], [1103, 0, settled], [2101, 0, n - settled]];
    } else if (r.category === "Uang Muka Hangus") {
      advance.set(key, get(advance, key) - n);
      lines = [[2101, n, 0], [4103, 0, n]];
    } else if (r.category === "Utang Awal Kendaraan") lines = [[3103, n, 0], [2201, 0, n]];
    else if (r.category === "Beli Kendaraan") lines = outOf(1201);
    else if (REFUNDS.includes(r.category)) {
      advance.set(key, get(advance, key) - n);
      lines = outOf(2101);
    } else if (r.category === "Jaminan Diterima") lines = into(2102);
    else if (r.category === "Jaminan Dikembalikan") lines = outOf(2102);
    else if (r.category === "Setoran Owner") lines = into(3101);
    else if (r.category === "Saldo Awal") lines = into(3103);
    else if (r.category === "Ambil Owner") lines = outOf(3102);
    else if (r.category === "Angsuran Kendaraan") lines = outOf(2201);
    else if (r.category === "Sewa unit rekanan") lines = outOf(2103);
    else if (EXPENSE[r.category]) lines = outOf(EXPENSE[r.category]);
    else throw new Error(`Kategori belum punya aturan jurnal: ${r.category}`);

    post(date, r.category, ref, r.category === "DP Sebelum Sistem" ? null : flow, lines);
  }
  for (const a of assets) {
    const ref = a.plate;
    const financed = Number(a.financed) || 0;
    if (a.source === "lama") post(a.start_date, "Aset awal", ref, null, [[1201, a.cost, 0], [3103, 0, a.cost]]);
    else post(a.start_date, "Pembelian dicicil", ref, null, [[1201, financed, 0], [2201, 0, financed]]);
    let [y, m] = a.start_date.split("-").map(Number);
    for (let key = a.start_date.slice(0, 7); key <= until; key = `${y}-${String(m).padStart(2, "0")}`) {
      const value = depreciation(a, key);
      const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
      post(`${key}-${last}`, "Penyusutan", ref, null, [[5114, value, 0], [1202, 0, value]]);
      if (++m > 12) { m = 1; y++; }
    }
  }
  return journal.sort((a, b) => a.date.localeCompare(b.date));
}

export function buildStatements(journal, month, bookings = []) {
  const balance = {};
  const period = {};
  const flow = { awal: 0, operasi: 0, pendanaan: 0, investasi: 0 };
  let openingCash = 0;

  for (const entry of journal) {
    const at = entry.date.slice(0, 7);
    if (at > month) continue;
    for (const { account, debit, credit } of entry.lines) {
      const net = debit - credit;
      balance[account] = (balance[account] || 0) + net;
      if (at === month) period[account] = (period[account] || 0) + net;
      if (account === 1101 || account === 1102) {
        if (at < month) openingCash += net;
        else if (entry.flow) flow[entry.flow] += net;
      }
    }
  }

  const sum = (map, from, to) => Object.entries(map).filter(([a]) => a >= from && a < to).reduce((n, [, v]) => n + v, 0);
  const revenue = -sum(period, 4000, 5000) || 0;
  const expense = sum(period, 5000, 6000);
  const earnings = -sum(balance, 4000, 6000) || 0;
  const partner = {};
  for (const e of journal) {
    if (e.date.slice(0, 7) > month) continue;
    for (const l of e.lines) if (l.account === 2103) partner[e.ref] = (partner[e.ref] || 0) + l.debit - l.credit;
  }
  const prepaid = Object.values(partner).reduce((n, v) => n + Math.max(0, v), 0);
  const assets = sum(balance, 1000, 2000) + prepaid;
  const liabilities = prepaid - sum(balance, 2000, 3000);
  const equity = (-sum(balance, 3000, 4000) || 0) + earnings;

  const warnings = [];
  const cancelled = new Set(bookings.filter((b) => ["Cancelled", "Rejected"].includes(b.booking_status)).map((b) => b.booking_id));
  const held = (ref) => journal.filter((e) => e.ref === ref && e.date.slice(0, 7) <= month).flatMap((e) => e.lines).filter((l) => l.account === 2101).reduce((n, l) => n + l.credit - l.debit, 0);
  if ([...cancelled].some((ref) => held(ref) > 0)) warnings.push("Ada uang dari booking batal. Putuskan dikembalikan atau hangus.");
  if (balance[2201] > 0) warnings.push("Saldo utang kendaraan minus. Catat Utang Awal Kendaraan.");
  if ((balance[1101] || 0) < 0 || (balance[1102] || 0) < 0) warnings.push("Saldo kas atau bank minus. Periksa saldo awal dan pencatatan.");
  if (bookings.some((b) => b.booking_status === "Completed" && !Number(b.estimated_price))) warnings.push("Ada sewa selesai dengan harga Rp0.");

  return {
    balance, period, revenue, expense, profit: revenue - expense,
    assets, liabilities, equity, flow, openingCash,
    closingCash: openingCash + flow.awal + flow.operasi + flow.pendanaan + flow.investasi,
    warnings,
  };
}

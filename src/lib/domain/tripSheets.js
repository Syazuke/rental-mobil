import XLSX from "xlsx-js-style";

const MONTHS = ["JANUARI", "FEBRUARI", "MARET", "APRIL", "MEI", "JUNI", "JULI", "AGUSTUS", "SEPTEMBER", "OKTOBER", "NOVEMBER", "DESEMBER"];
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MIN_ROWS = 20;

const border = { style: "thin", color: { rgb: "000000" } };
const BOX = { top: border, bottom: border, left: border, right: border };
const HEAD = { font: { bold: true }, fill: { fgColor: { rgb: "D9E1F2" } }, border: BOX, alignment: { horizontal: "center", vertical: "center", wrapText: true } };
const TITLE = { font: { bold: true, sz: 13 }, alignment: { horizontal: "center" } };

const day = (d) => ({ t: "n", v: Date.parse(d) / 86400000 + 25569, z: "dd/mm/yyyy" });
const money = (v) => (v ? { t: "n", v, z: "#,##0" } : "");

function duration(t) {
  const ms = Date.parse(`${t.end_date}T${t.end_time}:00Z`) - Date.parse(`${t.start_date}T${t.start_time}:00Z`);
  const hours = Math.max(0, Math.round(ms / 3600000));
  const days = Math.floor(hours / 24);
  const rest = hours % 24;
  return `${days ? `${days}H` : ""}${rest ? `${rest}J` : ""}`;
}

function table({ titles, headers, widths, rows, sumColumns }) {
  const blank = headers.map(() => "");
  const body = [...rows, ...Array.from({ length: Math.max(0, MIN_ROWS - rows.length) }, () => blank)]
    .map((row, i) => [i + 1, ...row.slice(1)]);
  const headerRow = titles.length + 1;
  const first = headerRow + 2;
  const last = headerRow + 1 + body.length;
  const total = headers.map((_, c) => {
    if (c === 0) return "TOTAL";
    if (!sumColumns.includes(c)) return "";
    const col = XLSX.utils.encode_col(c);
    const value = rows.reduce((sum, row) => sum + (row[c]?.v || 0), 0);
    return { t: "n", v: value, f: `SUM(${col}${first}:${col}${last})`, z: "#,##0" };
  });

  const ws = XLSX.utils.aoa_to_sheet([...titles.map((t) => [t]), [], headers, ...body, total]);
  ws["!cols"] = widths.map((wch) => ({ wch }));
  ws["!merges"] = titles.map((_, r) => ({ s: { r, c: 0 }, e: { r, c: headers.length - 1 } }));

  titles.forEach((_, r) => { ws[XLSX.utils.encode_cell({ r, c: 0 })].s = TITLE; });
  for (let r = headerRow; r <= last; r++) {
    for (let c = 0; c < headers.length; c++) {
      const ref = XLSX.utils.encode_cell({ r, c });
      ws[ref] ||= { t: "s", v: "" };
      ws[ref].s = r === headerRow ? HEAD : r === last ? { font: { bold: true }, border: BOX } : { border: BOX };
    }
  }
  return ws;
}

function monthSheet(trips, month, businessName) {
  const [year, m] = month.split("-").map(Number);
  return table({
    titles: ["DATA VISIT TRANSAKSI KONSUMEN", businessName, `BULAN ${MONTHS[m - 1]} ${year}`],
    headers: ["No", "Nama Penyewa", "NIK", "Type Mobil", "No. Polisi", "Ket.Mobil", "Tujuan", "Alamat", "Hari", "Tgl Berangkat", "Jam", "Tgl Pulang", "Jam", "Lama Sewa", "CASH", "TRANSPER", "RTR"],
    widths: [5, 26, 19, 18, 13, 11, 16, 28, 9, 14, 8, 14, 8, 11, 13, 13, 11],
    sumColumns: [14, 15, 16],
    rows: trips.map((t) => [
      "", t.customer_name, t.nik || "", t.unit_name || "", t.plate_number || "",
      t.booking_status === "Completed" ? "kembali" : "jalan", "", t.address || "",
      DAYS[new Date(`${t.start_date}T00:00:00Z`).getUTCDay()],
      day(t.start_date), t.start_time, day(t.end_date), t.end_time, duration(t),
      money(Number(t.cash)), money(Number(t.transfer)), "",
    ]),
  });
}

function carSheet(car, trips) {
  return table({
    titles: [`Laporan Keuangan ${car.unit_name || ""}`.trim(), car.plate],
    headers: ["No", "Nama Penyewa", "Alamat", "Tujuan", "Tnggl Berangkat", "Tnggl Pulang", "Lama Sewa", "Pelunasan Argo", "Ket"],
    widths: [5, 26, 30, 18, 16, 16, 11, 16, 12],
    sumColumns: [7],
    rows: trips.map((t) => {
      const cash = Number(t.cash);
      const transfer = Number(t.transfer);
      return [
        "", t.customer_name, t.address || "", "", day(t.start_date), day(t.end_date), duration(t),
        money(cash + transfer), [cash && "CASH", transfer && "TF"].filter(Boolean).join(" + "),
      ];
    }),
  });
}

function sheetName(wb, car) {
  const base = `${car.unit_name || "Mobil"} ${car.plate}`.replace(/[[\]:*?/\\]/g, " ").trim();
  let name = base.length > 31 ? `${base.slice(0, 31 - car.plate.length - 1)} ${car.plate}` : base;
  for (let i = 2; wb.SheetNames.some((n) => n.toLowerCase() === name.toLowerCase()); i++) name = `${base.slice(0, 27)} ${i}`;
  return name;
}

export function addTripSheets(wb, { trips, vehicles, month, businessName }) {
  const others = [...wb.SheetNames];
  XLSX.utils.book_append_sheet(wb, monthSheet(trips, month, businessName), "transaksi mobil");

  const cars = new Map(vehicles.map((v) => [v.plate, v]));
  for (const t of trips) {
    const plate = t.plate_number || "Tanpa plat";
    if (!cars.has(plate)) cars.set(plate, { plate, unit_name: t.unit_name });
  }
  for (const car of cars.values()) {
    const own = trips.filter((t) => (t.plate_number || "Tanpa plat") === car.plate);
    XLSX.utils.book_append_sheet(wb, carSheet(car, own), sheetName(wb, car));
  }

  wb.SheetNames = [...wb.SheetNames.filter((n) => !others.includes(n)), ...others];
  return wb;
}
import * as XLSX from "xlsx-js-style";
import { formatRupiah } from "@/lib/format";
import { getStatusLabel } from "@/lib/status";
import { BRAND_NAME } from "@/lib/constants";

const HEADERS = [
  "No",
  "Kode Booking",
  "Pelanggan",
  "No WhatsApp",
  "Unit",
  "Mulai",
  "Selesai",
  "Durasi (Hari)",
  "Estimasi Biaya",
  "Status Sewa",
  "Status Perbaikan",
  "Status Booking",
  "Catatan",
];

const COL_WIDTHS = [6, 16, 22, 16, 28, 12, 12, 9, 17, 15, 19, 20, 42];
const LAST_COL = HEADERS.length - 1;

const ROW = {
  TITLE: 0,
  SUBTITLE: 1,
  TOP_SPACER: 2,
  SUMMARY: 3,
  HEADER_SPACER: 4,
  HEADER: 5,
  FIRST_DATA: 6,
};

const COL = {
  NO: 0,
  BOOKING_ID: 1,
  CUSTOMER: 2,
  PHONE: 3,
  UNIT: 4,
  START_DATE: 5,
  END_DATE: 6,
  DURATION: 7,
  PRICE: 8,
  RENTAL_STATUS: 9,
  REPAIR_STATUS: 10,
  BOOKING_STATUS: 11,
  NOTES: 12,
};

const CENTER_COLS = new Set([
  COL.NO,
  COL.START_DATE,
  COL.END_DATE,
  COL.DURATION,
  COL.RENTAL_STATUS,
  COL.REPAIR_STATUS,
]);
const WRAP_COLS = new Set([COL.CUSTOMER, COL.UNIT, COL.NOTES]);
const STATUS_COLS = new Set([COL.RENTAL_STATUS, COL.REPAIR_STATUS, COL.BOOKING_STATUS]);
const TEXT_COLS = new Set([COL.PHONE, COL.START_DATE, COL.END_DATE]);

const HEADER_FILL = "FF0B0B0D";
const BRAND_GOLD = "FFD4AF37";
const ROW_STYLES = {
  green: { fill: "FFC6EFCE", text: "FF065F46", border: "FF86EFAC" },
  white: { fill: "FFFFFFFF", text: "FF111827", border: "FFD1D5DB" },
};

function thinBorder(color) {
  return {
    top: { style: "thin", color: { rgb: color } },
    bottom: { style: "thin", color: { rgb: color } },
    left: { style: "thin", color: { rgb: color } },
    right: { style: "thin", color: { rgb: color } },
  };
}

function estimateLines(text, width) {
  if (!text) return 1;
  const length = String(text).length;
  return Math.max(1, Math.ceil(length / Math.max(8, width - 2)));
}

function summaryLine(rows, printedAt) {
  const total = rows.length;
  const doneRepaired = rows.filter((r) => r.green).length;
  const totalEstimate = rows.reduce((sum, r) => sum + r.estimated_price, 0);
  const stamp = printedAt.toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" });
  return [
    `Total Pemesanan: ${total}`,
    `Selesai & Diperbaiki: ${doneRepaired}`,
    `Estimasi Pendapatan: ${formatRupiah(totalEstimate)}`,
    `Dicetak: ${stamp}`,
  ].join("   |   ");
}

function buildSheetData(rows, businessName, printedAt) {
  const emptyRow = () => Array(HEADERS.length).fill("");
  return [
    ["LAPORAN PEMESANAN", ...Array(HEADERS.length - 1).fill("")],
    [`${businessName} — Rental Management & Booking System`, ...Array(HEADERS.length - 1).fill("")],
    emptyRow(),
    [summaryLine(rows, printedAt), ...Array(HEADERS.length - 1).fill("")],
    emptyRow(),
    HEADERS,
    ...rows.map((r) => [
      r.no,
      r.booking_id,
      r.customer_name,
      r.phone_number,
      r.unit_name,
      r.start_date,
      r.end_date,
      r.duration,
      r.estimated_price,
      r.rental_status,
      r.repair_status,
      r.booking_status,
      r.notes,
    ]),
  ];
}

function styleReportHeader(ws, cellAt) {
  ws[cellAt(ROW.TITLE, 0)].s = {
    font: { name: "Calibri", sz: 16, bold: true, color: { rgb: BRAND_GOLD } },
    fill: { patternType: "solid", fgColor: { rgb: HEADER_FILL } },
    alignment: { horizontal: "left", vertical: "center", indent: 1 },
  };
  ws[cellAt(ROW.SUBTITLE, 0)].s = {
    font: { name: "Calibri", sz: 10, color: { rgb: "FF52525B" } },
    alignment: { horizontal: "left", vertical: "center", indent: 1 },
  };
  ws[cellAt(ROW.SUMMARY, 0)].s = {
    font: { name: "Calibri", sz: 10, bold: true, color: { rgb: "FF111827" } },
    fill: { patternType: "solid", fgColor: { rgb: "FFF3F4F6" } },
    alignment: { horizontal: "left", vertical: "center", indent: 1 },
  };

  for (let c = 0; c <= LAST_COL; c++) {
    ws[cellAt(ROW.HEADER, c)].s = {
      font: { name: "Calibri", sz: 10, bold: true, color: { rgb: BRAND_GOLD } },
      fill: { patternType: "solid", fgColor: { rgb: HEADER_FILL } },
      border: thinBorder("FF3F3F46"),
      alignment: { horizontal: "center", vertical: "center", wrapText: true },
    };
  }
}

function styleDataRow(ws, cellAt, row, rowIndex, sheetRows) {
  const r = ROW.FIRST_DATA + rowIndex;
  const lineCount = Math.max(
    estimateLines(row.unit_name, COL_WIDTHS[COL.UNIT]),
    estimateLines(row.customer_name, COL_WIDTHS[COL.CUSTOMER]),
    estimateLines(row.notes, COL_WIDTHS[COL.NOTES])
  );
  sheetRows[r] = { hpt: Math.max(22, lineCount * 14 + 8) };

  const colors = row.green ? ROW_STYLES.green : ROW_STYLES.white;

  for (let c = 0; c <= LAST_COL; c++) {
    const cell = ws[cellAt(r, c)];
    if (!cell) continue;
    const isStatus = STATUS_COLS.has(c);
    const isMoney = c === COL.PRICE;
    cell.s = {
      font: { name: "Calibri", sz: 10, bold: isStatus || isMoney, color: { rgb: colors.text } },
      fill: { patternType: "solid", fgColor: { rgb: colors.fill } },
      border: thinBorder(colors.border),
      alignment: {
        horizontal: isMoney ? "right" : CENTER_COLS.has(c) ? "center" : "left",
        vertical: "center",
        wrapText: WRAP_COLS.has(c),
        indent: CENTER_COLS.has(c) || isMoney ? 0 : 1,
      },
    };
    if (isMoney) cell.z = '"Rp" #,##0';
    if (TEXT_COLS.has(c)) cell.t = "s";
  }
}

function buildReportSheet(rows, businessName, printedAt) {
  const ws = XLSX.utils.aoa_to_sheet(buildSheetData(rows, businessName, printedAt));
  const lastDataRow = ROW.FIRST_DATA + rows.length - 1;

  ws["!cols"] = COL_WIDTHS.map((wch) => ({ wch }));
  ws["!merges"] = [
    { s: { r: ROW.TITLE, c: 0 }, e: { r: ROW.TITLE, c: LAST_COL } },
    { s: { r: ROW.SUBTITLE, c: 0 }, e: { r: ROW.SUBTITLE, c: LAST_COL } },
    { s: { r: ROW.SUMMARY, c: 0 }, e: { r: ROW.SUMMARY, c: LAST_COL } },
  ];
  ws["!rows"] = [{ hpt: 30 }, { hpt: 18 }, { hpt: 6 }, { hpt: 24 }, { hpt: 8 }];
  if (rows.length > 0) {
    ws["!autofilter"] = { ref: `A${ROW.HEADER + 1}:${XLSX.utils.encode_col(LAST_COL)}${lastDataRow + 1}` };
  }

  const cellAt = (r, c) => XLSX.utils.encode_cell({ r, c });
  styleReportHeader(ws, cellAt);
  ws["!rows"][ROW.HEADER] = { hpt: 28 };
  rows.forEach((row, index) => styleDataRow(ws, cellAt, row, index, ws["!rows"]));

  return ws;
}

export function isReportRowDone(booking) {
  return booking.booking_status === "Completed" && Boolean(booking.vehicle_repaired);
}

export function buildReportRows(bookings, units) {
  return bookings.map((b, index) => {
    const unit = units.find((u) => u.unit_id === b.unit_id);
    const done = b.booking_status === "Completed";
    const repaired = Boolean(b.vehicle_repaired);
    return {
      no: index + 1,
      booking_id: b.booking_id || "-",
      customer_name: b.customer_name || "-",
      phone_number: b.phone_number || "-",
      unit_name: unit ? unit.unit_name : b.unit_id || "-",
      start_date: b.start_date || "-",
      end_date: b.end_date || "-",
      duration: Number(b.duration) || 0,
      estimated_price: Number(b.estimated_price) || 0,
      rental_status: done ? "Selesai" : "Belum Selesai",
      repair_status: repaired ? "Sudah Diperbaiki" : "Belum Diperbaiki",
      booking_status: getStatusLabel(b.booking_status),
      notes: b.notes || "-",
      green: isReportRowDone(b),
    };
  });
}

export function buildBookingReportWorkbook({ bookings, units, businessName = BRAND_NAME, printedAt = new Date() }) {
  const rows = buildReportRows(bookings, units);
  const ws = buildReportSheet(rows, businessName, printedAt);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Laporan Pemesanan");
  return wb;
}

export function downloadBookingReport({ bookings, units, businessName, printedAt }) {
  const wb = buildBookingReportWorkbook({ bookings, units, businessName, printedAt });
  const now = printedAt || new Date();
  const datePart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  XLSX.writeFile(wb, `laporan-booking-arshakarentcar-${datePart}.xlsx`, { compression: true });
  return { total: bookings.length, green: bookings.filter(isReportRowDone).length };
}

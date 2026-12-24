import * as XLSX from "xlsx-js-style";
import { formatRupiah } from "@/lib/format";
import { getStatusLabel } from "@/lib/status";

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

const thinBorder = (color) => ({
  top: { style: "thin", color: { rgb: color } },
  bottom: { style: "thin", color: { rgb: color } },
  left: { style: "thin", color: { rgb: color } },
  right: { style: "thin", color: { rgb: color } },
});

function estimateLines(text, width) {
  if (!text) return 1;
  const length = String(text).length;
  return Math.max(1, Math.ceil(length / Math.max(8, width - 2)));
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
      green: done && repaired,
    };
  });
}

export function buildBookingReportWorkbook({ bookings, units, businessName = "cv.arshakarentcar", printedAt = new Date() }) {
  const rows = buildReportRows(bookings, units);
  const total = rows.length;
  const doneRepaired = rows.filter((r) => r.green).length;
  const totalEstimate = rows.reduce((sum, r) => sum + r.estimated_price, 0);
  const stamp = printedAt.toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" });

  const summary = [
    `Total Pemesanan: ${total}`,
    `Selesai & Diperbaiki: ${doneRepaired}`,
    `Estimasi Pendapatan: ${formatRupiah(totalEstimate)}`,
    `Dicetak: ${stamp}`,
  ].join("   |   ");

  const aoa = [
    ["LAPORAN PEMESANAN", ...Array(HEADERS.length - 1).fill("")],
    [`${businessName} — Rental Management & Booking System`, ...Array(HEADERS.length - 1).fill("")],
    Array(HEADERS.length).fill(""),
    [summary, ...Array(HEADERS.length - 1).fill("")],
    Array(HEADERS.length).fill(""),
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

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  const lastCol = HEADERS.length - 1;
  const headerRow = 5;
  const firstDataRow = 6;
  const lastDataRow = firstDataRow + rows.length - 1;

  ws["!cols"] = COL_WIDTHS.map((wch) => ({ wch }));
  ws["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: lastCol } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: lastCol } },
    { s: { r: 3, c: 0 }, e: { r: 3, c: lastCol } },
  ];
  ws["!rows"] = [{ hpt: 30 }, { hpt: 18 }, { hpt: 6 }, { hpt: 24 }, { hpt: 8 }];
  if (rows.length > 0) {
    ws["!autofilter"] = { ref: `A${headerRow + 1}:${XLSX.utils.encode_col(lastCol)}${lastDataRow + 1}` };
  }

  const cellAt = (r, c) => XLSX.utils.encode_cell({ r, c });

  ws[cellAt(0, 0)].s = {
    font: { name: "Calibri", sz: 16, bold: true, color: { rgb: "FFD4AF37" } },
    fill: { patternType: "solid", fgColor: { rgb: "FF0B0B0D" } },
    alignment: { horizontal: "left", vertical: "center", indent: 1 },
  };
  ws[cellAt(1, 0)].s = {
    font: { name: "Calibri", sz: 10, color: { rgb: "FF52525B" } },
    alignment: { horizontal: "left", vertical: "center", indent: 1 },
  };
  ws[cellAt(3, 0)].s = {
    font: { name: "Calibri", sz: 10, bold: true, color: { rgb: "FF111827" } },
    fill: { patternType: "solid", fgColor: { rgb: "FFF3F4F6" } },
    alignment: { horizontal: "left", vertical: "center", indent: 1 },
  };

  const centerCols = new Set([0, 5, 6, 7, 9, 10]);
  for (let c = 0; c <= lastCol; c++) {
    ws[cellAt(headerRow, c)].s = {
      font: { name: "Calibri", sz: 10, bold: true, color: { rgb: "FFD4AF37" } },
      fill: { patternType: "solid", fgColor: { rgb: "FF0B0B0D" } },
      border: thinBorder("FF3F3F46"),
      alignment: { horizontal: "center", vertical: "center", wrapText: true },
    };
  }
  ws["!rows"][headerRow] = { hpt: 28 };

  rows.forEach((row, i) => {
    const r = firstDataRow + i;
    const lineCount = Math.max(
      estimateLines(row.unit_name, COL_WIDTHS[4]),
      estimateLines(row.customer_name, COL_WIDTHS[2]),
      estimateLines(row.notes, COL_WIDTHS[12])
    );
    ws["!rows"][r] = { hpt: Math.max(22, lineCount * 14 + 8) };

    const fill = row.green ? "FFC6EFCE" : "FFFFFFFF";
    const textColor = row.green ? "FF065F46" : "FF111827";
    const borderColor = row.green ? "FF86EFAC" : "FFD1D5DB";

    for (let c = 0; c <= lastCol; c++) {
      const cell = ws[cellAt(r, c)];
      if (!cell) continue;
      const isStatus = c === 9 || c === 10 || c === 11;
      const isMoney = c === 8;
      cell.s = {
        font: { name: "Calibri", sz: 10, bold: isStatus || isMoney, color: { rgb: textColor } },
        fill: { patternType: "solid", fgColor: { rgb: fill } },
        border: thinBorder(borderColor),
        alignment: {
          horizontal: isMoney ? "right" : centerCols.has(c) ? "center" : "left",
          vertical: "center",
          wrapText: c === 2 || c === 4 || c === 12,
          indent: centerCols.has(c) || isMoney ? 0 : 1,
        },
      };
      if (isMoney) cell.z = '"Rp" #,##0';
      if (c === 3 || c === 5 || c === 6) cell.t = "s";
    }
  });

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

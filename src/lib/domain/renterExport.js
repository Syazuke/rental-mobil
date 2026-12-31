import XLSX from "xlsx-js-style";
import { readCheck } from "./unitCheck.js";

const HEAD = ["No.", "Kode", "Nama", "NIK", "Alamat", "No. HP", "Unit", "Plat", "Sewa", "Kembali", "Status", "Pembayaran", "Cek Unit"];

export const renterRows = (rows) => rows.map((r, i) => [
  i + 1, r.booking_id, r.customer_name, r.nik, r.address, r.phone_number, r.unit_name, r.plate_number,
  `${r.start_date} ${r.start_time}`, `${r.end_date} ${r.end_time}`,
  r.booking_status === "Completed" ? "Selesai" : "Dikonfirmasi", r.payment_status,
  readCheck(r.damage_note || "").status === "belum" ? "Belum dicek" : r.damage_note,
]);

export function downloadRenters(rows, month) {
  const sheet = XLSX.utils.aoa_to_sheet([HEAD, ...renterRows(rows)]);
  sheet["!cols"] = [5, 10, 22, 19, 34, 15, 22, 12, 17, 17, 13, 13, 30].map((wch) => ({ wch }));
  HEAD.forEach((_, c) => { sheet[XLSX.utils.encode_cell({ r: 0, c })].s = { font: { bold: true } }; });
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Data Penyewa");
  XLSX.writeFile(book, `Data_Penyewa_${month}.xlsx`);
}

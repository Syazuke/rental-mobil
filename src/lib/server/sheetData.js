import XLSX from "xlsx-js-style";
import { query } from "@/lib/server/db";
import { buildFinanceWorkbook } from "@/lib/domain/financeExport";
import { addTripSheets } from "@/lib/domain/tripSheets";
import { parseBusinessData } from "@/lib/domain/business";

const HIDDEN_FROM_ADMIN = "'Gaji', 'Saldo Awal', 'Setoran Owner', 'Ambil Owner', 'Angsuran Kendaraan', 'Bunga Angsuran', 'Utang Awal Kendaraan', 'Beli Kendaraan'";

const paid = (method) => `COALESCE((SELECT SUM(IF(f.category IN ('DP', 'Pelunasan'), f.amount, -CAST(f.amount AS SIGNED)))
  FROM finance_transactions f
  WHERE f.booking_id = b.booking_id AND f.cancel_reason IS NULL AND f.method ${method} 'Tunai'
    AND f.category IN ('DP', 'Pelunasan', 'Pengembalian DP', 'Pengembalian Lebih Bayar')), 0)`;

const pad = (n) => String(n).padStart(2, "0");

function cellValue(cell) {
  if (!cell || cell.v === undefined) return "";
  if (cell.z !== "dd/mm/yyyy") return cell.v;
  const d = new Date(Math.round((cell.v - 25569) * 86400000));
  return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
}

function toRows(ws) {
  if (!ws["!ref"]) return [];
  const range = XLSX.utils.decode_range(ws["!ref"]);
  return Array.from({ length: range.e.r + 1 }, (_, r) =>
    Array.from({ length: range.e.c + 1 }, (_, c) => cellValue(ws[XLSX.utils.encode_cell({ r, c })]))
  );
}

export async function sheetReport(role, month) {
  const owner = role === "owner";
  const [rows, extras, payroll, bookings, units, renters, trips, vehicles, [settings]] = await Promise.all([
    query(`SELECT * FROM finance_transactions ${owner ? "" : `WHERE category NOT IN (${HIDDEN_FROM_ADMIN})`} ORDER BY trx_date, id`),
    query("SELECT * FROM finance_booking_extras"),
    !owner ? [] : query("SELECT p.*, t.created_by AS paid_by, (SELECT a.username FROM audit_log a WHERE a.action = 'tambah_gaji' AND CAST(a.ref AS UNSIGNED) = p.id ORDER BY a.id DESC LIMIT 1) AS input_by FROM finance_payroll p LEFT JOIN finance_transactions t ON t.id = p.trx_id AND t.cancel_reason IS NULL ORDER BY p.period, p.id"),
    query("SELECT * FROM bookings ORDER BY id DESC"),
    query("SELECT unit_id, unit_name FROM units"),
    !owner ? [] : query(
      `SELECT b.booking_id, b.nik, b.address, b.address_ktp, b.phone_number, b.plate_number, b.damage_note,
        (SELECT COUNT(*) FROM bookings x WHERE x.damage_note LIKE 'Rusak:%' AND (x.phone_number = b.phone_number OR (b.nik <> '' AND x.nik = b.nik))) AS damage_count
      FROM bookings b WHERE b.booking_status IN ('Confirmed', 'Completed')`
    ),
    query(
      `SELECT b.customer_name, b.nik, b.address, b.plate_number, u.unit_name, b.booking_status,
        DATE_FORMAT(b.start_date, '%Y-%m-%d') AS start_date, b.start_time,
        DATE_FORMAT(b.end_date, '%Y-%m-%d') AS end_date, b.end_time,
        ${paid("=")} AS cash, ${paid("<>")} AS transfer
      FROM bookings b LEFT JOIN units u ON u.unit_id = b.unit_id
      WHERE b.booking_status IN ('Confirmed', 'Completed') AND DATE_FORMAT(b.start_date, '%Y-%m') = ?
      ORDER BY b.start_date, b.start_time`,
      [month]
    ),
    query("SELECT v.plate, u.unit_name FROM vehicles v LEFT JOIN units u ON u.unit_id = v.unit_id ORDER BY u.unit_name, v.plate"),
    query("SELECT data FROM business_settings WHERE setting_id = 1"),
  ]);

  const businessName = (settings && parseBusinessData(settings.data)?.business_name) || "";
  const wb = buildFinanceWorkbook({ role, rows, extras, payroll, bookings, units, renters, month, businessName });
  addTripSheets(wb, { trips, vehicles, month, businessName });
  return wb.SheetNames.map((name) => ({ name, rows: toRows(wb.Sheets[name]) }));
}
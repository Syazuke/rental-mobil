import { writeFileSync } from "node:fs";
import { bookings, rows, extras } from "../tests/contoh/data.mjs";

const value = (v) => (v === null ? "NULL" : typeof v === "number" ? v : `'${String(v).replace(/'/g, "''")}'`);
const insert = (table, list) => list.map((o) => `INSERT INTO ${table} (${Object.keys(o).join(", ")}) VALUES (${Object.values(o).map(value).join(", ")});`).join("\n");

writeFileSync("database/data-contoh.sql", [
  "-- HANYA untuk database uji. Jangan diimpor ke database asli.",
  "DELETE FROM finance_transactions WHERE created_by = 'contoh';",
  "DELETE FROM finance_booking_extras WHERE booking_id LIKE 'CTH-%';",
  "DELETE FROM bookings WHERE booking_id LIKE 'CTH-%';",
  insert("bookings", bookings),
  insert("finance_booking_extras", extras),
  insert("finance_transactions", rows.map(({ id, ...r }) => r)),
].join("\n") + "\n");

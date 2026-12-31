import test from "node:test";
import assert from "node:assert/strict";
import { unitCash } from "../src/lib/domain/unitCash.js";

test("uang per unit: booking, plat, pengembalian, batal, dan periode", () => {
  const t = (id, category, amount, more = {}) => ({ id, category, amount, trx_date: "2026-12-10", ...more });
  const d = unitCash({
    unit: { unit_id: "U1", vehicles: [{ plate: "Z 1 A" }] },
    bookings: [{ booking_id: "B1", unit_id: "U1", plate_number: "Z1A" }],
    rows: [
      t(1, "Pelunasan", 500, { booking_id: "B1" }),
      t(2, "Pengembalian Lebih Bayar", 100, { booking_id: "B1" }),
      t(3, "BBM", 50, { plate: "Z1A" }),
      t(4, "BBM", 999, { plate: "Z1A", cancel_reason: "salah" }),
      t(5, "Servis", 70, { plate: "Z1A", trx_date: "2026-11-01" }),
      t(6, "Gaji", 300),
      t(7, "Jaminan Diterima", 200, { booking_id: "B1" }),
    ],
    first: "2026-12",
    last: "2026-12",
  });
  assert.deepEqual([d.income, d.expense, d.net, d.rows.length], [400, 50, 350, 3]);
  assert.deepEqual(d.plates, [{ plate: "Z 1 A", income: 400, expense: 50 }]);
});

import test from "node:test";
import assert from "node:assert/strict";
import { buildJournal, buildStatements } from "../src/lib/domain/akuntansi.js";
import { buildBoard } from "../src/lib/domain/armada.js";
import { bookings, rows, extras } from "./contoh/data.mjs";

const journal = buildJournal({ rows, bookings, extras });
const s = buildStatements(journal, "2026-12", bookings);
const of = (ref, account) => journal.filter((e) => e.ref === ref).flatMap((e) => e.lines).filter((l) => l.account === account).reduce((n, l) => n + l.debit - l.credit, 0);
const board = buildBoard({ vehicles: bookings.map((b) => ({ plate: b.plate_number })), bookings, month: "2026-12", now: "2026-12-29 10:00" });
const cell = (plate, day) => board.rows.find((r) => r.plate === plate).cells[day - 1].state;

test("persamaan dasar seimbang", () => {
  assert.equal(s.assets, s.liabilities + s.equity);
  assert.equal(s.closingCash, s.balance[1101] + s.balance[1102]);
});
test("DP dan pelunasan diakui sekali beserta denda", () => assert.deepEqual([of("CTH-01", 4101), of("CTH-01", 4102), of("CTH-01", 1103)], [-1600000, -150000, 150000]));
test("DP sewa belum selesai tetap uang muka", () => assert.deepEqual([of("CTH-02", 4101), of("CTH-02", 2101)], [0, -400000]));
test("batal dan sudah direfund tidak diperingatkan", () => {
  const only = buildJournal({ rows: rows.filter((r) => r.booking_id === "CTH-03"), bookings });
  assert.deepEqual(buildStatements(only, "2026-12", bookings).warnings, []);
});
test("batal belum direfund diperingatkan", () => assert.ok(s.warnings.some((w) => w.includes("batal"))));
test("jaminan bukan pendapatan", () => assert.equal(of("CTH-06", 2102), -500000));
test("rekanan dibayar sebelum sewa selesai lunas tanpa sisa", () => assert.equal(of("CTH-07", 2103), 0));
test("uang muka ke rekanan disajikan sebagai aset", () => {
  const early = buildStatements(buildJournal({ rows: rows.filter((r) => r.category === "Sewa unit rekanan") }), "2026-12");
  assert.deepEqual([early.assets, early.liabilities], [0, 0]);
});
test("transaksi batal tidak dihitung", () => assert.equal(s.period[5101], 150000));
test("kembali lebih awal membebaskan mobil", () => assert.deepEqual([cell("Z1897PD", 12), cell("Z1897PD", 13)], ["done", "free"]));
test("kembali lebih awal mengakui pendapatan saat kembali", () => assert.equal(journal.find((e) => e.ref === "CTH-05" && e.memo === "Sewa selesai").date, "2026-12-12"));
test("mobil terlambat tampil merah", () => assert.equal(cell("Z1291PI", 29), "late"));

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildTodayTasks, buildPartnerCarsSlot } from "../src/lib/domain/dashboardTasks.js";

const today = "2027-01-02";

function booking(overrides) {
  return {
    booking_id: "BK-X",
    booking_status: "Confirmed",
    start_date: today,
    end_date: today,
    due: 0,
    picked_up_at: null,
    ...overrides,
  };
}

test("tugas hari ini memisahkan antar, kembali, telat, dan tagih", () => {
  const bookings = [
    booking({ booking_id: "ANTAR", start_date: today }),
    booking({ booking_id: "ANTAR-TERTUNDA", start_date: "2026-12-30", end_date: "2027-01-05" }),
    booking({ booking_id: "KEMBALI", picked_up_at: "2027-01-01 08:00:00" }),
    booking({ booking_id: "KEMBALI-TELAT", picked_up_at: "2027-01-01 08:00:00" }),
    booking({ booking_id: "TELAT", start_date: "2026-12-28", end_date: "2026-12-30", picked_up_at: "2026-12-28 08:00:00" }),
    booking({ booking_id: "TAGIH-SELESAI", booking_status: "Completed", due: 75000 }),
    booking({ booking_id: "TAGIH-BERJALAN", start_date: "2027-01-05", end_date: "2027-01-06", due: 50000 }),
    booking({ booking_id: "LUNAS", booking_status: "Completed", due: 0 }),
    booking({ booking_id: "BATAL", booking_status: "Cancelled", due: 50000 }),
    booking({ booking_id: "MENUNGGU", booking_status: "Pending" }),
  ];
  const overdueBookings = [
    { booking: bookings.find((b) => b.booking_id === "TELAT"), days: 3 },
    { booking: bookings.find((b) => b.booking_id === "KEMBALI-TELAT"), days: 1 },
  ];

  const tasks = buildTodayTasks({ bookings, units: [], overdueBookings, today });

  assert.deepEqual(tasks.antar.map((b) => b.booking_id), ["ANTAR-TERTUNDA", "ANTAR"]);
  assert.deepEqual(tasks.kembali.map((b) => b.booking_id), ["KEMBALI"]);
  assert.deepEqual(tasks.telat.map((item) => item.booking.booking_id), ["TELAT", "KEMBALI-TELAT"]);
  assert.deepEqual(tasks.tagih.map((b) => b.booking_id).sort(), ["TAGIH-BERJALAN", "TAGIH-SELESAI"]);
  assert.deepEqual(tasks.counts, { antar: 2, kembali: 1, telat: 2, tagih: 2 });
  assert.equal(tasks.today, today);
});

test("tugas hari ini aman untuk data kosong", () => {
  const tasks = buildTodayTasks({ today });
  assert.deepEqual(tasks.counts, { antar: 0, kembali: 0, telat: 0, tagih: 0 });
  assert.deepEqual(tasks.antar, []);
  assert.deepEqual(tasks.kembali, []);
  assert.deepEqual(tasks.telat, []);
  assert.deepEqual(tasks.tagih, []);
});

test("slot mobil di rekan tidak mengarang data", () => {
  const empty = buildPartnerCarsSlot();
  assert.equal(empty.ready, false);
  assert.deepEqual(empty.items, []);
  assert.match(empty.emptyMessage, /Menunggu data dari Orang 2/);
  const alsoEmpty = buildPartnerCarsSlot([]);
  assert.equal(alsoEmpty.ready, false);
  assert.deepEqual(alsoEmpty.items, []);
  const filled = buildPartnerCarsSlot([{ plate_number: "D 1 ABC" }]);
  assert.equal(filled.ready, true);
  assert.equal(filled.items.length, 1);
});

test("Overview menata tugas hari ini di atas, keuangan dan grafik di bawah", () => {
  const source = readFileSync("src/features/admin/overview/OverviewTab.jsx", "utf8");
  const at = (text) => source.indexOf(text);
  assert.ok(at("Tugas hari ini") >= 0, "judul tugas hari ini ada");
  assert.ok(at("Mobil di rekan") > at("Tugas hari ini"), "slot mobil rekan setelah tugas");
  assert.ok(at("<FinanceSummary") > at("Mobil di rekan"), "keuangan setelah tugas dan mobil rekan");
  assert.ok(at("5 armada paling lama disewa") > at("<FinanceSummary"), "grafik bawah setelah keuangan");
  for (const label of ["Antar", "Kembali", "Telat", "Tagih"]) {
    assert.match(source, new RegExp(label), `label tugas ${label}`);
  }
  assert.match(source, /buildTodayTasks/);
  assert.match(source, /buildPartnerCarsSlot/);
  assert.match(source, /emptyMessage/);
  assert.match(source, /\{owner && <FinanceSummary/, "ringkasan keuangan tetap khusus owner");
});

test("hak akses owner dan admin di halaman admin tidak berubah", () => {
  const source = readFileSync("src/app/admin/page.js", "utf8");
  assert.match(source, /owner=\{role === "owner"\}/);
  assert.match(source, /role === "owner" && <AccountingTab/);
  assert.match(source, /onAddUnit=\{role === "owner" \? \(\) => openUnitModal\(\) : undefined\}/);
  assert.match(source, /readOnly=\{role !== "owner"\}/);
});

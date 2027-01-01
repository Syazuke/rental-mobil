import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  AUTO_REFRESH_INTERVAL_MS,
  AUTO_REFRESH_TABS,
  canRefreshNow,
  nextClockDelay,
  shouldAutoRefresh,
} from "../src/features/admin/autoRefresh.js";

const read = (path) => readFileSync(path, "utf8");

test("refresh otomatis hanya untuk dashboard, transaksi, dan tagihan", () => {
  assert.deepEqual(AUTO_REFRESH_TABS, ["overview", "transactions", "bills"]);
  for (const tab of ["overview", "transactions", "bills"]) {
    assert.equal(shouldAutoRefresh(tab), true, tab);
    assert.equal(canRefreshNow({ tab, hidden: false }), true, tab);
    assert.equal(canRefreshNow({ tab, hidden: true }), false, `${tab} saat tab browser tersembunyi`);
  }
  for (const tab of [
    "bookings",
    "units",
    "categories",
    "board",
    "finance",
    "books",
    "accounting",
    "evaluation",
    "payroll",
    "testimonials",
    "content",
    undefined,
    null,
    "",
  ]) {
    assert.equal(shouldAutoRefresh(tab), false, String(tab));
    assert.equal(canRefreshNow({ tab, hidden: false }), false, String(tab));
  }
});

test("jeda jam mengikuti jatuh tempo terdekat dan maksimal 30 detik", () => {
  const now = Date.parse("2027-01-02T02:59:45Z");
  assert.equal(AUTO_REFRESH_INTERVAL_MS, 30000);
  assert.equal(nextClockDelay([], now), 30000);
  const soon = {
    booking_id: "BK-1",
    booking_status: "Confirmed",
    end_date: "2027-01-02",
    end_time: "10:00",
  };
  assert.ok(nextClockDelay([soon], now) > 0 && nextClockDelay([soon], now) < 30000);
  const past = { ...soon, end_date: "2027-01-01", end_time: "08:00" };
  assert.equal(nextClockDelay([past], now), 30000);
});

test("useAdminClock memakai aturan refresh bersama dan memberi refreshToken", () => {
  const hook = read("src/features/admin/hooks/useAdminClock.js");
  assert.match(hook, /shouldAutoRefresh/);
  assert.match(hook, /refreshToken/);
  assert.match(hook, /setRefreshToken/);
  assert.match(hook, /canRefreshNow|shouldAutoRefresh/);
  assert.doesNotMatch(hook, /tab !== "content"/);
  assert.doesNotMatch(hook, /window\.location\.reload/);
  assert.doesNotMatch(hook, /router\.refresh/);
});

test("refresh dashboard dan keuangan tidak me-reset form, modal, atau scroll", () => {
  const page = read("src/app/admin/page.js");
  assert.match(page, /const \{ now, refreshToken \} = useAdminClock/);
  assert.match(page, /refreshToken=\{refreshToken\}/);
  assert.match(page, /<FinanceTab/);
  assert.doesNotMatch(page, /<FinanceTab[^>]*\bkey=\{?refreshToken/);
  assert.doesNotMatch(page, /<OverviewTab[^>]*\bkey=\{?refreshToken/);

  const finance = read("src/features/admin/finance/FinanceTab.jsx");
  assert.match(finance, /refreshToken/);
  assert.match(finance, /loadRef\.current\(true\)|load\(true\)/);
  const loadLine = finance.match(/const load = useCallback\(([\s\S]*?)\n  useEffect\(/);
  assert.ok(loadLine, "definisi load ditemukan");
  assert.match(loadLine[1], /setRows/);
  assert.match(loadLine[1], /setMore/);
  assert.doesNotMatch(loadLine[1], /setForm|setMonth|setAction|setSaving/);
  assert.doesNotMatch(finance, /window\.location\.reload/);
  assert.doesNotMatch(finance, /router\.refresh/);

  const summary = read("src/features/admin/overview/FinanceSummary.jsx");
  assert.match(summary, /refreshToken/);
  assert.match(summary, /\[bookings, attempt, refreshToken\]/);
  const overview = read("src/features/admin/overview/OverviewTab.jsx");
  assert.match(overview, /refreshToken=\{refreshToken\}/);
});

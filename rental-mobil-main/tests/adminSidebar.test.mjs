import test from "node:test";
import assert from "node:assert/strict";
import {
  ADMIN_SIDEBAR_DEFAULT_WIDTH,
  ADMIN_SIDEBAR_EXPANDED_MIN_WIDTH,
  ADMIN_SIDEBAR_MAX_WIDTH,
  ADMIN_SIDEBAR_MIN_WIDTH,
  ADMIN_SIDEBAR_STORAGE_KEY,
  applySidebarCssVars,
  buildSidebarCssVars,
  clampSidebarWidth,
  getAdminContentScale,
  getSidebarProgress,
  readStoredSidebarWidth,
  writeStoredSidebarWidth,
} from "../src/features/admin/sidebarLayout.js";

function createStorage() {
  const map = new Map();
  return {
    map,
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
  };
}

test("membatasi lebar sidebar ke rentang minimum dan maksimum", () => {
  assert.equal(clampSidebarWidth(10), ADMIN_SIDEBAR_MIN_WIDTH);
  assert.equal(clampSidebarWidth(500), ADMIN_SIDEBAR_MAX_WIDTH);
  assert.equal(clampSidebarWidth(200), 200);
  assert.equal(clampSidebarWidth("180.6"), 181);
  assert.equal(clampSidebarWidth("rusak"), ADMIN_SIDEBAR_DEFAULT_WIDTH);
  assert.equal(clampSidebarWidth(Number.NaN), ADMIN_SIDEBAR_DEFAULT_WIDTH);
});

test("menghitung progres sidebar dan skala konten utama", () => {
  const middle = ADMIN_SIDEBAR_MIN_WIDTH + (ADMIN_SIDEBAR_MAX_WIDTH - ADMIN_SIDEBAR_MIN_WIDTH) / 2;
  assert.equal(getSidebarProgress(ADMIN_SIDEBAR_MIN_WIDTH), 0);
  assert.equal(getSidebarProgress(ADMIN_SIDEBAR_MAX_WIDTH), 1);
  assert.equal(getSidebarProgress(middle), 0.5);
  assert.equal(getAdminContentScale(ADMIN_SIDEBAR_MIN_WIDTH), 1);
  assert.equal(getAdminContentScale(ADMIN_SIDEBAR_MAX_WIDTH), 0.92);
  assert.ok(getAdminContentScale(middle) > 0.92 && getAdminContentScale(middle) < 1);
});

test("membentuk variabel CSS sidebar yang menyesuaikan ukuran", () => {
  const compact = buildSidebarCssVars(ADMIN_SIDEBAR_MIN_WIDTH);
  const wide = buildSidebarCssVars(ADMIN_SIDEBAR_MAX_WIDTH);
  assert.equal(compact["--admin-sidebar-width"], "88px");
  assert.equal(wide["--admin-sidebar-width"], "340px");
  assert.ok(parseFloat(wide["--admin-sidebar-label"]) > parseFloat(compact["--admin-sidebar-label"]));
  assert.ok(parseFloat(wide["--admin-sidebar-icon"]) > parseFloat(compact["--admin-sidebar-icon"]));
  assert.ok(parseFloat(wide["--admin-sidebar-item-px"]) > parseFloat(compact["--admin-sidebar-item-px"]));
  assert.equal(ADMIN_SIDEBAR_EXPANDED_MIN_WIDTH > ADMIN_SIDEBAR_MIN_WIDTH, true);
});

test("menerapkan variabel CSS ke elemen shell", () => {
  const props = new Map();
  const el = {
    style: {
      setProperty: (key, value) => props.set(key, value),
    },
  };
  assert.equal(applySidebarCssVars(el, ADMIN_SIDEBAR_MAX_WIDTH), true);
  assert.equal(props.get("--admin-sidebar-width"), "340px");
  assert.equal(props.get("--admin-content-scale"), "0.92");
  assert.equal(applySidebarCssVars(null, 200), false);
  assert.equal(applySidebarCssVars({}, 200), false);
});

test("menyimpan dan membaca lebar sidebar dengan aman", () => {
  const storage = createStorage();
  assert.equal(readStoredSidebarWidth(storage), ADMIN_SIDEBAR_DEFAULT_WIDTH);
  assert.equal(writeStoredSidebarWidth(999, storage), true);
  assert.equal(storage.map.get(ADMIN_SIDEBAR_STORAGE_KEY), String(ADMIN_SIDEBAR_MAX_WIDTH));
  assert.equal(readStoredSidebarWidth(storage), ADMIN_SIDEBAR_MAX_WIDTH);
  storage.setItem(ADMIN_SIDEBAR_STORAGE_KEY, "rusak");
  assert.equal(readStoredSidebarWidth(storage), ADMIN_SIDEBAR_DEFAULT_WIDTH);
  assert.equal(readStoredSidebarWidth(null), ADMIN_SIDEBAR_DEFAULT_WIDTH);
  const broken = {
    getItem() {
      throw new Error("blocked");
    },
    setItem() {
      throw new Error("blocked");
    },
  };
  assert.equal(readStoredSidebarWidth(broken), ADMIN_SIDEBAR_DEFAULT_WIDTH);
  assert.equal(writeStoredSidebarWidth(150, broken), false);
});

import test from "node:test";
import assert from "node:assert/strict";
import { canAccessDashboard, canSeePayroll, DASHBOARD_ROLES, hasFullAccess } from "../src/lib/domain/roles.js";

test("hanya admin dan owner yang bisa mengakses dashboard", () => {
  assert.deepEqual(DASHBOARD_ROLES, ["admin", "owner"]);
  assert.equal(canAccessDashboard("admin"), true);
  assert.equal(canAccessDashboard("owner"), true);
  assert.equal(canAccessDashboard(" Admin "), true);
  assert.equal(canAccessDashboard("staff"), false);
  assert.equal(canAccessDashboard(""), false);
  assert.equal(canAccessDashboard(null), false);
  assert.equal(canAccessDashboard(undefined), false);
});

test("admin berakses penuh, gaji hanya untuk owner", () => {
  assert.equal(hasFullAccess("admin"), true);
  assert.equal(hasFullAccess("staff"), false);
  assert.equal(canSeePayroll("owner"), true);
  assert.equal(canSeePayroll("admin"), false);
});

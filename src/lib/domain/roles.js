export const DASHBOARD_ROLES = ["admin", "owner"];

export function canAccessDashboard(role) {
  return DASHBOARD_ROLES.includes(String(role || "").trim().toLowerCase());
}


// Admin mengurus semuanya seperti Owner. Satu-satunya pengecualian: gaji.
export const hasFullAccess = canAccessDashboard;
export const canSeePayroll = (role) => role === "owner";

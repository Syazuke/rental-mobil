export const DASHBOARD_ROLES = ["admin", "owner"];

export function canAccessDashboard(role) {
  return DASHBOARD_ROLES.includes(String(role || "").trim().toLowerCase());
}

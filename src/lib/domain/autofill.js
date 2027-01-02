export const PROFILE_KEYS = ["customer_name", "phone_number", "address", "address_ktp"];

// Isian yang diketik admin tidak ditimpa. Yang kosong, atau masih sama dengan isian otomatis sebelumnya, diperbarui.
export function autofill(current, profile, previous = {}) {
  const changes = {};
  const filled = {};
  for (const key of PROFILE_KEYS) {
    const value = current[key] || "";
    if (value && value !== previous[key]) continue;
    const next = profile?.[key] || "";
    if (next) filled[key] = next;
    if (next !== value) changes[key] = next;
  }
  return { changes, filled };
}

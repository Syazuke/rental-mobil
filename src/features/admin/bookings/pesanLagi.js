export const PACKAGES = { "Lepas Kunci": "lepas-kunci", "Dengan Sopir": "sopir", "Drop Bandara/Stasiun": "drop-bandara-stasiun", "Paket Tour": "paket-tour", Ziarah: "ziarah", "Acara Keluarga": "acara-keluarga", "Wedding Car": "wedding-car" };
export const REPEAT_EVENT = "pesan-lagi";

// Pelanggan, unit, dan layanan disalin. Tanggal dan pembayaran selalu diisi baru.
export function repeatFields(b) {
  const driver = b.service_addon === "driver";
  const service = Object.keys(PACKAGES).find((k) => PACKAGES[k] === b.service_package) || (driver ? "Dengan Sopir" : "Lepas Kunci");
  return { unit_id: b.unit_id, service, driver };
}

// Dititipkan di sini karena form belum tentu terpasang saat tombol ditekan.
let pending = null;
export function requestRepeat(values) {
  pending = values;
  window.dispatchEvent(new Event(REPEAT_EVENT));
}
export const peekRepeat = () => pending;
export const clearRepeat = () => { pending = null; };

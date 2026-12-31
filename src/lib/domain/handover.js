// Centang wajib saat Mulai Sewa. Dipakai server dan panel admin agar aturannya sama.
const CHECKS = [
  { key: "nik_ktp", label: "NIK dan alamat KTP cocok dengan KTP asli" },
  { key: "alamat", label: "Alamat tinggal sudah dikonfirmasi" },
  { key: "kk", label: "KK diterima", selfDriveOnly: true },
  { key: "sim", label: "SIM berlaku", selfDriveOnly: true },
];

// Tanpa sopir berarti lepas kunci.
export const handoverChecks = (booking) => CHECKS.filter((c) => !c.selfDriveOnly || booking.service_addon !== "driver");

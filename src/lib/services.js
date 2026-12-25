export const SERVICES = [
  {
    id: "sopir",
    label: "Sewa dengan Sopir",
    description: "Perjalanan lebih nyaman bersama sopir berpengalaman.",
  },
  {
    id: "paket-tour",
    label: "Paket Tour",
    description: "Paket perjalanan wisata ke destinasi pilihan Anda.",
  },
  {
    id: "acara-keluarga",
    label: "Acara Keluarga",
    description: "Armada untuk acara kumpul keluarga dan momen spesial.",
  },
  {
    id: "ziarah",
    label: "Ziarah",
    description: "Perjalanan ziarah rombongan dengan unit yang nyaman.",
  },
  {
    id: "mobil-pernikahan",
    label: "Mobil Pernikahan",
    description: "Mobil elegan untuk melengkapi hari pernikahan Anda.",
  },
  {
    id: "drop-bandara-stasiun",
    label: "Drop Bandara & Stasiun",
    description: "Pengantaran dan penjemputan ke bandara atau stasiun.",
  },
  {
    id: "lepas-kunci",
    label: "Lepas Kunci",
    description: "Sewa kendaraan mandiri dengan tarif harian.",
  },
];

export const DEFAULT_SERVICE_PACKAGE = "lepas-kunci";

export function getServiceLabel(serviceId) {
  return SERVICES.find((service) => service.id === serviceId)?.label || "-";
}

import {
  ArrowLeftRight,
  Banknote,
  Receipt,
  BarChart3,
  CalendarCheck2,
  CarFront,
  LayoutDashboard,
  Settings,
  Tags,
  Wallet,
} from "lucide-react";
import { DEFAULT_UNIT_IMAGE } from "@/lib/constants";

export const ADMIN_NAV_ITEMS = [
  { group: "Operasional", id: "overview", icon: LayoutDashboard, label: "Overview" },
  { id: "bookings", icon: CalendarCheck2, label: "Manajemen Booking" },
  { id: "units", icon: CarFront, label: "Manajemen Unit" },
  { id: "evaluation", icon: BarChart3, label: "Evaluasi Mobil" },
  { id: "categories", icon: Tags, label: "Kategori" },
  { group: "Keuangan", id: "finance", icon: Wallet, label: "Ringkasan & Grafik" },
  { id: "transactions", icon: ArrowLeftRight, label: "Transaksi" },
  { id: "bills", icon: Receipt, label: "Tagihan & Rekanan" },
  { id: "payroll", icon: Banknote, label: "Penggajian" },
  { group: "Pengaturan", id: "content", icon: Settings, label: "Konten Bisnis" },
];

export const FINANCE_TABS = ["finance", "transactions", "bills", "payroll"];

export const PRESET_IMAGES = [
  { label: "Sedan Silver (Mercedes)", value: DEFAULT_UNIT_IMAGE },
  { label: "SUV Putih (Porsche)", value: "/images/porsche-suv.jpg" },
  { label: "Sport Coupe Abu-abu", value: "/images/sport-coupe.jpg" },
  { label: "Hatchback Biru (Toyota)", value: "/images/toyota-hatchback.jpg" },
  { label: "Luxury MPV Hitam", value: "/images/luxury-mpv.jpg" },
];

export const CHART_TOOLTIP = {
  contentStyle: { backgroundColor: "#1b1b20", border: "1px solid rgba(212,175,55,0.35)", borderRadius: 12, color: "#f4f4f5" },
  labelStyle: { color: "#e4e4e7" },
  itemStyle: { color: "#f4f4f5" },
};
export const CHART_TICK = { fontSize: 11, fill: "#a1a1aa" };
export const CHART_GRID = "rgba(255,255,255,0.08)";
export const CHART_LEGEND = { fontSize: 11, color: "#d4d4d8" };

const DEFAULT_UNIT_DESCRIPTION = "Unit bersih, terawat, siap digunakan untuk perjalanan Anda.";

export function getUnitFormValues(unit, categories) {
  return {
    name: unit?.unit_name || "",
    categoryId: unit?.category_id || categories[0]?.category_id || 1,
    price: unit ? unit.price : 500000,
    status: unit?.availability_status || "available",
    transmission: unit?.transmission || "Otomatis",
    fuel: unit?.fuel || "Pertamax 92",
    seats: unit?.seats || 5,
    image: unit?.image_url || DEFAULT_UNIT_IMAGE,
    description: unit?.description || DEFAULT_UNIT_DESCRIPTION,
  };
}

export function buildUnitPayload(form) {
  return {
    unit_name: form.name.trim(),
    category_id: Number(form.categoryId),
    price: Number(form.price),
    availability_status: form.status,
    transmission: form.transmission,
    fuel: form.fuel.trim(),
    seats: Number(form.seats) || 5,
    image_url: form.image,
    description: form.description.trim(),
  };
}

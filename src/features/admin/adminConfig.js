import {
  ArrowLeftRight,
  BookOpen,
  Banknote,
  Camera,
  Receipt,
  BarChart3,
  CalendarCheck2,
  CalendarRange,
  CarFront,
  LayoutDashboard,
  MapPinned,
  Settings,
  Tags,
  Users,
  Wallet,
} from "lucide-react";
import { DEFAULT_UNIT_IMAGE } from "@/lib/utils/constants";

export const ADMIN_NAV_ITEMS = [
  { group: "Operasional", id: "overview", icon: LayoutDashboard, label: "Overview", shortLabel: "Overview" },
  { id: "bookings", icon: CalendarCheck2, label: "Booking", shortLabel: "Booking" },
  { id: "board", icon: CalendarRange, label: "Armada", shortLabel: "Armada" },
  { id: "customers", icon: Users, label: "Pelanggan", shortLabel: "Pelanggan" },
  { group: "Katalog", id: "units", icon: CarFront, label: "Unit", shortLabel: "Unit" },
  { id: "categories", icon: Tags, label: "Kategori", shortLabel: "Kategori" },
  { group: "Keuangan", id: "transactions", icon: ArrowLeftRight, label: "Transaksi", shortLabel: "Transaksi" },
  { id: "bills", icon: Receipt, label: "Tagihan & Rekanan", shortLabel: "Tagihan" },
  { id: "finance", report: true, ownerOnly: true, icon: Wallet, label: "Ringkasan & Grafik", shortLabel: "Ringkasan" },
  { id: "books", report: true, icon: BookOpen, label: "Laporan & Buku Besar", shortLabel: "Buku Besar" },
  { id: "accounting", report: true, ownerOnly: true, icon: BookOpen, label: "Akuntansi", shortLabel: "Akuntansi" },
  { id: "evaluation", report: true, icon: BarChart3, label: "Evaluasi Kendaraan", shortLabel: "Evaluasi Kendaraan" },
  { id: "payroll", ownerOnly: true, icon: Banknote, label: "Penggajian", shortLabel: "Gaji" },
  { group: "Website", id: "areas", icon: MapPinned, label: "Halaman Area", shortLabel: "Area" },
  { id: "testimonials", icon: Camera, label: "Dokumentasi Pelanggan", shortLabel: "Dokumentasi" },
  { id: "content", icon: Settings, label: "Konten Bisnis", shortLabel: "Konten" },
];

export const FINANCE_TABS = ["finance", "transactions", "books", "bills", "payroll"];

const allowed = (role) => ADMIN_NAV_ITEMS.filter((item) => role === "owner" || !item.ownerOnly);

export const getReportTabs = (role) => allowed(role).filter((item) => item.report);

// Semua halaman laporan diwakili satu menu "Laporan" di sidebar.
export function getNavItems(role) {
  const first = getReportTabs(role)[0];
  return allowed(role)
    .filter((item) => !item.report || item === first)
    .map((item) => (item === first ? { ...item, icon: BarChart3, label: "Laporan", shortLabel: "Laporan" } : item));
}

export const PRESET_IMAGES = [
  { label: "Sedan Silver (Mercedes)", value: DEFAULT_UNIT_IMAGE },
  { label: "SUV Putih (Porsche)", value: "/images/porsche-suv.jpg" },
  { label: "Sport Coupe Abu-abu", value: "/images/sport-coupe.jpg" },
  { label: "Hatchback Biru (Toyota)", value: "/images/toyota-hatchback.jpg" },
  { label: "Luxury MPV Hitam", value: "/images/luxury-mpv.jpg" },
];

export const CHART_TOOLTIP = {
  contentStyle: {
    backgroundColor: "#1a1a1f",
    border: "1px solid rgba(242,186,5,0.4)",
    borderRadius: 12,
    color: "#f5f2e9",
  },
  labelStyle: { color: "#e2d8ba" },
  itemStyle: { color: "#f5f2e9" },
};
export const CHART_TICK = { fontSize: 11, fill: "#c2b285" };
export const CHART_GRID = "rgba(242,186,5,0.14)";
export const CHART_LEGEND = { fontSize: 11, color: "#e2d8ba" };

export function getChartTheme(theme) {
  if (theme === "light") {
    return {
      tooltip: {
        contentStyle: {
          backgroundColor: "#ffffff",
          border: "1px solid rgba(11,11,13,0.18)",
          borderRadius: 12,
          color: "#0b0b0d",
        },
        labelStyle: { color: "#1e1e22" },
        itemStyle: { color: "#0b0b0d" },
      },
      tick: { fontSize: 11, fill: "#45454d" },
      grid: "rgba(11,11,13,0.1)",
      legend: { fontSize: 11, color: "#1e1e22" },
      primary: "#f2ba05",
      secondary: "#111114",
    };
  }
  return {
    tooltip: CHART_TOOLTIP,
    tick: CHART_TICK,
    grid: CHART_GRID,
    legend: CHART_LEGEND,
    primary: "#f2ba05",
    secondary: "#14b8a6",
  };
}

const DEFAULT_UNIT_DESCRIPTION =
  "Unit bersih, terawat, siap digunakan untuk perjalanan Anda.";

export function getUnitFormValues(unit, categories) {
  return {
    name: unit?.unit_name || "",
    categoryId: unit?.category_id || categories[0]?.category_id || 1,
    price: unit ? unit.price : 500000,
    hourlyPrice: unit?.hourly_price || 0,
    monthlyPrice: unit?.monthly_price || 0,
    yearlyPrice: unit?.yearly_price || 0,
    serviceType: unit?.service_type || "Lepas Kunci",
    status: unit?.availability_status || "available",
    transmission: unit?.transmission || "Otomatis",
    fuel: unit?.fuel || "Pertamax 92",
    seats: unit?.seats || 5,
    image: unit?.image_url || DEFAULT_UNIT_IMAGE,
    description: unit?.description || DEFAULT_UNIT_DESCRIPTION,
    features: (unit?.features || []).filter((f) => !f.startsWith("Bagasi: ")),
    luggage: (unit?.features || []).find((f) => f.startsWith("Bagasi: "))?.slice(8) || "",
    ac: unit?.ac || "Ya",
    doors: unit?.doors ?? 5,
  };
}

export function buildUnitPayload(form) {
  return {
    unit_name: form.name.trim(),
    category_id: Number(form.categoryId),
    price: form.price === "" ? 0 : Number(form.price),
    hourly_price: form.hourlyPrice === "" ? 0 : Number(form.hourlyPrice),
    monthly_price: form.monthlyPrice === "" ? 0 : Number(form.monthlyPrice),
    yearly_price: form.yearlyPrice === "" ? 0 : Number(form.yearlyPrice),
    service_type: form.serviceType || "Lepas Kunci",
    availability_status: form.status,
    transmission: form.transmission,
    fuel: form.fuel.trim(),
    seats: Number(form.seats) || 5,
    image_url: form.image,
    description: form.description.trim(),
    features: [...form.features, ...(form.luggage.trim() ? [`Bagasi: ${form.luggage.trim()}`] : [])],
    ac: form.ac,
    doors: Number(form.doors) || 0,
  };
}

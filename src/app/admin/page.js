"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlarmClock,
  BadgeCheck,
  BarChart3,
  BellRing,
  CalendarCheck2,
  CalendarRange,
  CarFront,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Hourglass,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Plus,
  Settings,
  Tags,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useRental } from "@/context/RentalContext";
import { buildWhatsAppUrl, formatRupiah, getOverdueBookings, getOverdueDays, hasBookingConflict } from "@/lib/format";
import { BOOKING_STATUS_GROUPS, getStatusLabel } from "@/lib/status";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";
import StatusBadge from "@/components/StatusBadge";
const PRESET_IMAGES = [
  { label: "Sedan Silver (Mercedes)", value: "/images/mercedes-sedan.jpg" },
  { label: "SUV Putih (Porsche)", value: "/images/porsche-suv.jpg" },
  { label: "Sport Coupe Abu-abu", value: "/images/sport-coupe.jpg" },
  { label: "Hatchback Biru (Toyota)", value: "/images/toyota-hatchback.jpg" },
  { label: "Luxury MPV Hitam", value: "/images/luxury-mpv.jpg" },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const {
    business,
    categories,
    units,
    bookings,
    getCategoryName,
    updateBookingStatus,
    saveUnit,
    toggleUnitActive,
    addCategory,
    updateBusiness,
    showToast,
  } = useRental();

  const [tab, setTab] = useState("overview");
  const [bookingFilter, setBookingFilter] = useState("Semua");

  const [unitModal, setUnitModal] = useState({ open: false, unit: null });
  const [detailBookingId, setDetailBookingId] = useState(null);

  const [uName, setUName] = useState("");
  const [uCat, setUCat] = useState(1);
  const [uPrice, setUPrice] = useState(500000);
  const [uStatus, setUStatus] = useState("available");
  const [uTrans, setUTrans] = useState("Otomatis");
  const [uFuel, setUFuel] = useState("Pertamax 92");
  const [uSeats, setUSeats] = useState(5);
  const [uImg, setUImg] = useState("/images/mercedes-sedan.jpg");
  const [uDesc, setUDesc] = useState("");

  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  const [bForm, setBForm] = useState(business);
  useEffect(() => setBForm(business), [business]);

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function checkAuth() {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        if (!data.session) router.push("/admin/login");
      } else if (sessionStorage.getItem("demo_admin_logged_in") !== "true") {
        router.push("/admin/login");
      }
    }
    checkAuth();
  }, [router]);

  const opsSummary = useMemo(
    () =>
      BOOKING_STATUS_GROUPS.map((group) => {
        const items = bookings.filter((b) => group.statuses.includes(b.booking_status));
        return {
          status: group.label,
          jumlah: items.length,
          nilai: items.reduce((sum, b) => sum + (Number(b.estimated_price) || 0), 0),
          color: group.color,
        };
      }),
    [bookings]
  );

  const fleetByCategory = useMemo(
    () =>
      categories.map((c) => ({
        kategori: c.category_name,
        tersedia: units.filter((u) => u.category_id === c.category_id && u.active && u.availability_status === "available").length,
        sibuk: units.filter((u) => u.category_id === c.category_id && (!u.active || u.availability_status !== "available")).length,
      })),
    [categories, units]
  );

  const availableUnits = units.filter((u) => u.active && u.availability_status === "available").length;
  const rentedUnits = units.filter((u) => u.availability_status === "rented").length;
  const pendingCount = bookings.filter((b) => b.booking_status === "Pending").length;
  const completedCount = bookings.filter((b) => b.booking_status === "Completed").length;
  const overdueBookings = useMemo(() => getOverdueBookings(bookings, now), [bookings, now]);
  const overdueCount = overdueBookings.length;
  const estRevenue = bookings
    .filter((b) => ["Confirmed", "Completed"].includes(b.booking_status))
    .reduce((sum, b) => sum + (Number(b.estimated_price) || 0), 0);
  const utilPct = units.length ? Math.round((rentedUnits / units.length) * 100) : 0;

  const activeStatusGroup = BOOKING_STATUS_GROUPS.find((g) => g.label === bookingFilter);
  const filteredBookings =
    bookingFilter === "Semua"
      ? bookings
      : bookingFilter === "Belum Dikembalikan"
      ? overdueBookings.map((item) => item.booking)
      : activeStatusGroup
      ? bookings.filter((b) => activeStatusGroup.statuses.includes(b.booking_status))
      : bookings;
  const detailBooking = bookings.find((b) => b.booking_id === detailBookingId);
  const detailUnit = detailBooking ? units.find((u) => u.unit_id === detailBooking.unit_id) : null;
  const detailOverdueDays = detailBooking ? getOverdueDays(detailBooking, now) : 0;
  const detailConflict =
    detailBooking && detailBooking.booking_status === "Pending"
      ? hasBookingConflict(bookings, detailBooking.unit_id, detailBooking.start_date, detailBooking.end_date, detailBooking.booking_id)
      : null;

  function openUnitModal(unit = null) {
    setUName(unit?.unit_name || "");
    setUCat(unit?.category_id || categories[0]?.category_id || 1);
    setUPrice(unit ? unit.price : 500000);
    setUStatus(unit?.availability_status || "available");
    setUTrans(unit?.transmission || "Otomatis");
    setUFuel(unit?.fuel || "Pertamax 92");
    setUSeats(unit?.seats || 5);
    setUImg(unit?.image_url || "/images/mercedes-sedan.jpg");
    setUDesc(unit?.description || "Unit bersih, terawat, siap digunakan untuk perjalanan Anda.");
    setUnitModal({ open: true, unit });
  }

  function handleSaveUnit(e) {
    e.preventDefault();
    saveUnit(
      {
        unit_name: uName.trim(),
        category_id: Number(uCat),
        price: Number(uPrice),
        availability_status: uStatus,
        transmission: uTrans,
        fuel: uFuel.trim(),
        seats: Number(uSeats) || 5,
        image_url: uImg,
        description: uDesc.trim(),
      },
      unitModal.unit?.unit_id || null
    );
    setUnitModal({ open: false, unit: null });
  }

  function handleAddCategory(e) {
    e.preventDefault();
    if (!catName.trim()) return;
    addCategory(catName.trim(), catDesc.trim());
    setCatName("");
    setCatDesc("");
  }

  function handleSaveBusiness(e) {
    e.preventDefault();
    updateBusiness({ ...bForm, wa_number: String(bForm.wa_number || "").replace(/[^0-9]/g, "") });
  }

  function exportCsv() {
    const headers = ["Kode Booking", "Pelanggan", "No WA", "Unit", "Mulai", "Selesai", "Durasi", "Estimasi Biaya", "Status"];
    const rows = bookings.map((b) => {
      const u = units.find((x) => x.unit_id === b.unit_id);
      return [b.booking_id, b.customer_name, b.phone_number, u ? u.unit_name : b.unit_id, b.start_date, b.end_date, b.duration, b.estimated_price, getStatusLabel(b.booking_status)]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(",");
    });
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "laporan-booking-arshakarentcar.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Laporan CSV berhasil diunduh.");
  }

  async function handleLogout() {
    if (isSupabaseConfigured && supabase) await supabase.auth.signOut();
    sessionStorage.removeItem("demo_admin_logged_in");
    router.push("/admin/login");
  }

  const navItems = [
    { id: "overview", icon: LayoutDashboard, label: "Overview" },
    { id: "units", icon: CarFront, label: "Manajemen Unit" },
    { id: "bookings", icon: CalendarCheck2, label: "Manajemen Booking" },
    { id: "categories", icon: Tags, label: "Kategori" },
    { id: "content", icon: Settings, label: "Konten Bisnis" },
    { id: "reports", icon: BarChart3, label: "Laporan" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">

      <aside className="lg:w-max lg:min-w-64 bg-brand text-white flex flex-col shrink-0">
        <div className="p-5 flex items-center gap-2.5 border-b border-white/15">
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center"><CarFront className="w-5 h-5" /></div>
          <div>
            <div className="font-bold text-sm leading-tight">{business.business_name}</div>
            <div className="text-[11px] text-white/70">Admin Dashboard</div>
          </div>
        </div>
        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {navItems.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`w-fit shrink-0 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${tab === id ? "bg-white text-brand font-bold shadow" : "text-white/85 hover:bg-white/10"}`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
              {id === "bookings" && (pendingCount > 0 || overdueCount > 0) && (
                <span className="ml-auto flex items-center gap-1">
                  {pendingCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-accent text-white font-bold">{pendingCount}</span>
                  )}
                  {overdueCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-red-500 text-white font-bold" title="Booking terlambat">{overdueCount}</span>
                  )}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="mt-auto p-3 border-t border-white/15 flex lg:flex-col gap-1">
          <Link href="/" className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm text-white/85 hover:bg-white/10">
            <ExternalLink className="w-4 h-4" /><span>Lihat Website</span>
          </Link>
          <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm text-white/85 hover:bg-white/10 text-left">
            <LogOut className="w-4 h-4" /><span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="w-full">
          {overdueBookings.length > 0 && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 sm:p-5">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <BellRing className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold text-red-800">Notifikasi Keterlambatan Pengembalian</h2>
                    <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold">{overdueBookings.length} unit terlambat</span>
                  </div>
                  <p className="text-xs text-red-700/80 mt-1">
                    Customer berikut sudah melewati batas waktu sewa dan belum mengembalikan unit.
                  </p>
                  <div className="mt-3 space-y-2">
                    {overdueBookings.map(({ booking: b, days }) => {
                      const unit = units.find((x) => x.unit_id === b.unit_id);
                      return (
                        <div key={b.booking_id} className="bg-white rounded-xl border border-red-100 p-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-sm text-gray-900">{b.customer_name}</span>
                              <StatusBadge status="overdue" label={`Belum Dikembalikan (${days} hari)`} />
                            </div>
                            <div className="text-xs text-gray-600 mt-1.5">
                              {unit ? unit.unit_name : b.unit_id} &bull; {b.booking_id} &bull; Jatuh tempo {b.end_date}
                            </div>
                            <div className="text-xs text-gray-500 mt-0.5">{b.phone_number}</div>
                          </div>
                          <div className="flex flex-wrap gap-2 shrink-0">
                            <a
                              href={buildWhatsAppUrl(business.wa_number, business.business_name, b, unit ? unit.unit_name : b.unit_id)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-emerald-100 transition"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> Hubungi
                            </a>
                            <button
                              onClick={() => updateBookingStatus(b.booking_id, "Completed")}
                              className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition inline-flex items-center gap-1.5"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Tandai Dikembalikan
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "overview" && (
            <div className="space-y-6">
              <div className="hero-pattern rounded-[24px] p-6 sm:p-7 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Dashboard Admin {business.business_name}</h1>
                  <p className="text-white/80 text-xs sm:text-sm mt-1">
                    Estimasi pendapatan terkonfirmasi: <strong className="text-accent">{formatRupiah(estRevenue)}</strong> &bull; Utilisasi armada saat ini: <strong>{utilPct}%</strong>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <button onClick={() => openUnitModal()} className="px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Tambah Unit
                  </button>
                  <button onClick={() => setTab("bookings")} className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2">
                    <Clock className="w-4 h-4" /> Menunggu Konfirmasi ({pendingCount})
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: "Total Unit", val: units.length, sub: "Terdaftar di katalog", icon: CarFront, cls: "bg-gray-100 text-gray-800" },
                  { label: "Unit Tersedia", val: availableUnits, sub: "Siap dipesan", icon: CheckCircle2, cls: "bg-emerald-50 text-emerald-600" },
                  { label: "Disewa", val: rentedUnits, sub: `${utilPct}% dari total armada`, icon: KeyRound, cls: "bg-amber-50 text-amber-500" },
                  { label: "Total Booking", val: bookings.length, sub: "Semua status", icon: CalendarRange, cls: "bg-brand-soft text-brand" },
                  { label: "Menunggu Konfirmasi", val: pendingCount, sub: "Perlu tindak lanjut", icon: Hourglass, cls: "bg-accent-soft text-accent" },
                  { label: "Booking Dikembalikan", val: completedCount, sub: "Transaksi selesai", icon: BadgeCheck, cls: "bg-purple-50 text-brand-dark" },
                ].map(({ label, val, sub, icon: Icon, cls }) => (
                  <div key={label} className="bg-white rounded-2xl p-5 border border-gray-100 card-shadow flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${cls}`}><Icon className="w-6 h-6" /></div>
                    <div>
                      <div className="text-xs font-medium text-gray-500">{label}</div>
                      <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight">{val}</div>
                      <div className="text-[11px] text-gray-400">{sub}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 card-shadow">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                      <h3 className="font-bold text-base text-gray-900">Diagram Ringkasan Operasional &amp; Estimasi Pendapatan</h3>
                      <p className="text-xs text-gray-500">Perbandingan estimasi nilai transaksi &amp; jumlah booking per status</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-brand-soft text-brand text-[11px] font-semibold">Live Data</span>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={opsSummary}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                        <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                        <YAxis yAxisId="left" tick={{ fontSize: 10 }} tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(1)} jt` : v)} />
                        <YAxis yAxisId="right" orientation="right" allowDecimals={false} tick={{ fontSize: 10 }} />
                        <Tooltip formatter={(value, name) => (name === "Estimasi Nilai (Rp)" ? formatRupiah(value) : `${value} transaksi`)} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar yAxisId="left" dataKey="nilai" name="Estimasi Nilai (Rp)" radius={[10, 10, 0, 0]} maxBarThickness={46}>
                          {opsSummary.map((entry) => (
                            <Cell key={entry.status} fill={entry.color} />
                          ))}
                        </Bar>
                        <Line yAxisId="right" type="monotone" dataKey="jumlah" name="Jumlah Booking" stroke="#3C1FA8" strokeWidth={2.5} dot={{ r: 4 }} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-4 bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 card-shadow">
                  <h3 className="font-bold text-base text-gray-900">Distribusi Status Booking</h3>
                  <p className="text-xs text-gray-500 mb-4">Proporsi seluruh permintaan sewa</p>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={opsSummary} dataKey="jumlah" nameKey="status" innerRadius={50} outerRadius={80} paddingAngle={3}>
                          {opsSummary.map((entry) => (
                            <Cell key={entry.status} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 card-shadow">
                  <h3 className="font-bold text-base text-gray-900">Status Armada per Kategori</h3>
                  <p className="text-xs text-gray-500 mb-4">Unit tersedia dibanding disewa / nonaktif</p>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={fleetByCategory} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} />
                        <YAxis dataKey="kategori" type="category" width={85} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="tersedia" name="Tersedia" stackId="a" fill="#10B981" radius={[0, 4, 4, 0]} />
                        <Bar dataKey="sibuk" name="Disewa / Nonaktif" stackId="a" fill="#FF9E0C" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 card-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-base text-gray-900">Aktivitas Pemesanan Terbaru</h3>
                      <p className="text-xs text-gray-500">Klik baris untuk konfirmasi atau lihat riwayat status</p>
                    </div>
                    <button onClick={() => setTab("bookings")} className="text-xs font-semibold text-brand hover:underline">Lihat semua &rarr;</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                          <th className="pb-2.5">Kode</th>
                          <th className="pb-2.5">Pelanggan</th>
                          <th className="pb-2.5">Unit</th>
                          <th className="pb-2.5 text-right">Estimasi</th>
                          <th className="pb-2.5 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {bookings.slice(0, 5).map((b) => {
                          const u = units.find((x) => x.unit_id === b.unit_id);
                          const lateDays = getOverdueDays(b, now);
                          return (
                            <tr key={b.booking_id} onClick={() => setDetailBookingId(b.booking_id)} className="hover:bg-gray-50 cursor-pointer transition">
                              <td className="py-3 font-semibold text-xs text-brand whitespace-nowrap">{b.booking_id}</td>
                              <td className="py-3 font-medium text-gray-900 whitespace-nowrap">{b.customer_name}</td>
                              <td className="py-3 text-gray-600 text-xs">
                                <div>{u ? u.unit_name : b.unit_id}</div>
                                {lateDays > 0 && <StatusBadge status="overdue" label={`Belum Dikembalikan (${lateDays} hari)`} />}
                              </td>
                              <td className="py-3 text-right font-semibold text-xs whitespace-nowrap">{formatRupiah(b.estimated_price)}</td>
                              <td className="py-3 text-right"><StatusBadge status={b.booking_status} /></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "units" && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-2xl font-extrabold text-gray-900">Manajemen Unit</h1>
                  <p className="text-sm text-gray-500">Tambah, ubah, nonaktifkan, atau perbarui status ketersediaan unit.</p>
                </div>
                <button onClick={() => openUnitModal()} className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-semibold inline-flex items-center gap-2 w-fit">
                  <Plus className="w-4 h-4" /> Tambah Unit Baru
                </button>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-left text-xs text-gray-500">
                    <tr><th className="px-5 py-3.5">Unit</th><th className="px-5 py-3.5">Kategori</th><th className="px-5 py-3.5">Harga / Hari</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5 text-right">Aksi</th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {units.map((u) => (
                      <tr key={u.unit_id} className="hover:bg-gray-50/70">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <img src={u.image_url} alt="" className="w-14 h-10 rounded-lg object-cover bg-gray-100" />
                            <div>
                              <div className="font-bold text-gray-900">{u.unit_name}</div>
                              <div className="text-xs text-gray-500">{u.unit_id} &bull; {u.transmission}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-gray-600">{getCategoryName(u.category_id)}</td>
                        <td className="px-5 py-3.5 font-semibold text-brand">{formatRupiah(u.price)}</td>
                        <td className="px-5 py-3.5"><StatusBadge status={u.active ? u.availability_status : "inactive"} /></td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1.5">
                          <button onClick={() => openUnitModal(u)} className="px-3 py-1.5 rounded-lg bg-brand-soft text-brand text-xs font-semibold hover:bg-brand hover:text-white transition">Edit</button>
                          <button onClick={() => toggleUnitActive(u.unit_id)} className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 text-xs font-semibold hover:bg-gray-200 transition">{u.active ? "Nonaktifkan" : "Aktifkan"}</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "bookings" && (
            <div>
              <div className="mb-6">
                <h1 className="text-2xl font-extrabold text-gray-900">Manajemen Booking</h1>
                <p className="text-sm text-gray-500">Dilengkapi deteksi benturan jadwal (BR-06) dan riwayat perubahan status (BR-09).</p>
              </div>
              <div className="flex flex-wrap gap-2 mb-5">
                {["Semua", ...BOOKING_STATUS_GROUPS.map((g) => g.label), "Belum Dikembalikan"].map((t) => (
                  <button
                    key={t}
                    onClick={() => setBookingFilter(t)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                      bookingFilter === t
                        ? t === "Belum Dikembalikan"
                          ? "bg-red-600 text-white"
                          : "bg-brand text-white"
                        : t === "Belum Dikembalikan"
                        ? "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                        : "bg-white text-gray-700 border border-gray-200 hover:bg-brand-soft"
                    }`}
                  >
                    {t}{t === "Belum Dikembalikan" && overdueCount > 0 ? ` (${overdueCount})` : ""}
                  </button>
                ))}
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-left text-xs text-gray-500">
                    <tr><th className="px-5 py-3.5">Kode</th><th className="px-5 py-3.5">Pelanggan</th><th className="px-5 py-3.5">Unit &amp; Jadwal</th><th className="px-5 py-3.5">Estimasi</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5 text-right">Aksi</th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredBookings.map((b) => {
                      const u = units.find((x) => x.unit_id === b.unit_id);
                      const lateDays = getOverdueDays(b, now);
                      return (
                        <tr key={b.booking_id} className={`hover:bg-gray-50/70 ${lateDays > 0 ? "bg-red-50/40" : ""}`}>
                          <td className="px-5 py-3.5 font-bold text-xs text-brand">{b.booking_id}</td>
                          <td className="px-5 py-3.5">
                            <div className="font-semibold text-gray-900">{b.customer_name}</div>
                            <div className="text-xs text-gray-500">{b.phone_number}</div>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="font-medium text-gray-800">{u ? u.unit_name : b.unit_id}</div>
                            <div className="text-xs text-gray-500">{b.start_date} s/d {b.end_date} ({b.duration} hari)</div>
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-gray-900">{formatRupiah(b.estimated_price)}</td>
                          <td className="px-5 py-3.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <StatusBadge status={b.booking_status} />
                              {lateDays > 0 && <StatusBadge status="overdue" label={`Belum Dikembalikan (${lateDays} hari)`} />}
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <button onClick={() => setDetailBookingId(b.booking_id)} className="px-3 py-1.5 rounded-lg bg-brand-soft text-brand text-xs font-semibold hover:bg-brand hover:text-white transition">Kelola</button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredBookings.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-5 py-10 text-center text-sm text-gray-500">Tidak ada booking untuk filter ini.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "categories" && (
            <div>
              <div className="mb-6">
                <h1 className="text-2xl font-extrabold text-gray-900">Manajemen Kategori</h1>
                <p className="text-sm text-gray-500">Kelola kategori kendaraan yang tampil di filter katalog.</p>
              </div>
              <form onSubmit={handleAddCategory} className="bg-white rounded-2xl p-5 border border-gray-100 mb-6 flex flex-col sm:flex-row gap-3">
                <input value={catName} onChange={(e) => setCatName(e.target.value)} required placeholder="Nama kategori baru (mis. Hatchback)" className="flex-1 px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm" />
                <input value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Deskripsi singkat" className="flex-1 px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm" />
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold">Tambah</button>
              </form>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((c) => {
                  const count = units.filter((u) => u.category_id === c.category_id).length;
                  return (
                    <div key={c.category_id} className="bg-white rounded-2xl p-5 border border-gray-100">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-bold text-gray-900">{c.category_name}</h3>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-soft text-brand">{count} unit</span>
                      </div>
                      <p className="text-xs text-gray-500">{c.description || "-"}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "content" && (
            <div>
              <div className="mb-6">
                <h1 className="text-2xl font-extrabold text-gray-900">Manajemen Konten Bisnis</h1>
                <p className="text-sm text-gray-500">Perubahan akan langsung memperbarui header, hero, kontak, dan footer website publik.</p>
              </div>
              <form onSubmit={handleSaveBusiness} className="bg-white rounded-2xl p-6 border border-gray-100 space-y-4 w-full">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="text-xs font-semibold text-gray-700 mb-1 block">Nama Bisnis</label><input value={bForm.business_name} onChange={(e) => setBForm({ ...bForm, business_name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm" /></div>
                  <div><label className="text-xs font-semibold text-gray-700 mb-1 block">Nomor WhatsApp (62...)</label><input value={bForm.wa_number} onChange={(e) => setBForm({ ...bForm, wa_number: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm" /></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="text-xs font-semibold text-gray-700 mb-1 block">Telepon Tampilan</label><input value={bForm.phone} onChange={(e) => setBForm({ ...bForm, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm" /></div>
                  <div><label className="text-xs font-semibold text-gray-700 mb-1 block">Email</label><input value={bForm.email} onChange={(e) => setBForm({ ...bForm, email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm" /></div>
                </div>
                <div><label className="text-xs font-semibold text-gray-700 mb-1 block">Alamat Lengkap</label><input value={bForm.address} onChange={(e) => setBForm({ ...bForm, address: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm" /></div>
                <div><label className="text-xs font-semibold text-gray-700 mb-1 block">Headline Hero Beranda</label><input value={bForm.tagline} onChange={(e) => setBForm({ ...bForm, tagline: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm" /></div>
                <div><label className="text-xs font-semibold text-gray-700 mb-1 block">Jam Operasional</label><input value={bForm.hours} onChange={(e) => setBForm({ ...bForm, hours: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm" /></div>
                <div><label className="text-xs font-semibold text-gray-700 mb-1 block">Deskripsi Singkat Footer</label><textarea rows={2} value={bForm.description} onChange={(e) => setBForm({ ...bForm, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm" /></div>
                <button type="submit" className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-white font-semibold text-sm">Simpan Perubahan Konten</button>
              </form>
            </div>
          )}

          {tab === "reports" && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-2xl font-extrabold text-gray-900">Laporan Pemesanan</h1>
                  <p className="text-sm text-gray-500">Ringkasan jumlah transaksi dan estimasi pendapatan berdasarkan status.</p>
                </div>
                <button onClick={exportCsv} className="px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-sm font-semibold inline-flex items-center gap-2 w-fit">
                  <Download className="w-4 h-4" /> Export CSV
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-2xl p-5 border border-gray-100">
                  <div className="text-xs text-gray-500 mb-1">Total Estimasi Pendapatan (Dikonfirmasi + Dikembalikan)</div>
                  <div className="text-2xl font-extrabold text-brand">{formatRupiah(estRevenue)}</div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-gray-100">
                  <div className="text-xs text-gray-500 mb-1">Total Seluruh Pemesanan</div>
                  <div className="text-2xl font-extrabold text-gray-900">{bookings.length} transaksi</div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-gray-100">
                  <div className="text-xs text-gray-500 mb-1">Tingkat Penyelesaian</div>
                  <div className="text-2xl font-extrabold text-emerald-600">{bookings.length ? Math.round((completedCount / bookings.length) * 100) : 0}%</div>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-5 border border-gray-100">
                <h3 className="font-bold text-sm text-gray-900 mb-4">Jumlah Booking Berdasarkan Status</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {BOOKING_STATUS_GROUPS.map((group) => (
                    <div key={group.label} className="bg-surface rounded-xl p-3.5 text-center border border-gray-100">
                      <div className="mb-1 flex justify-center"><StatusBadge status={group.statuses[0]} /></div>
                      <div className="text-2xl font-extrabold text-gray-900">{bookings.filter((b) => group.statuses.includes(b.booking_status)).length}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {unitModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f0a23]/55 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-3xl">
              <h3 className="font-bold text-lg text-gray-900">{unitModal.unit ? "Edit Data Unit" : "Tambah Unit Baru"}</h3>
              <button onClick={() => setUnitModal({ open: false, unit: null })} className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveUnit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="text-xs font-semibold text-gray-700 mb-1 block">Nama Unit *</label><input required value={uName} onChange={(e) => setUName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm" /></div>
                <div><label className="text-xs font-semibold text-gray-700 mb-1 block">Kategori *</label><select value={uCat} onChange={(e) => setUCat(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm">{categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}</select></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="text-xs font-semibold text-gray-700 mb-1 block">Harga per Hari (Rp) *</label><input type="number" min={50000} step={10000} required value={uPrice} onChange={(e) => setUPrice(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm" /></div>
                <div><label className="text-xs font-semibold text-gray-700 mb-1 block">Status Ketersediaan</label><select value={uStatus} onChange={(e) => setUStatus(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm"><option value="available">Tersedia</option><option value="rented">Disewa</option><option value="maintenance">Perawatan</option></select></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="text-xs font-semibold text-gray-700 mb-1 block">Transmisi</label><select value={uTrans} onChange={(e) => setUTrans(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-sm"><option value="Otomatis">Otomatis</option><option value="Manual">Manual</option></select></div>
                <div><label className="text-xs font-semibold text-gray-700 mb-1 block">Bahan Bakar</label><input value={uFuel} onChange={(e) => setUFuel(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-sm" /></div>
                <div><label className="text-xs font-semibold text-gray-700 mb-1 block">Kursi</label><input type="number" min={2} max={15} value={uSeats} onChange={(e) => setUSeats(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-sm" /></div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-700 mb-1 block">Foto Studio Preset</label>
                <select value={uImg} onChange={(e) => setUImg(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm">
                  {PRESET_IMAGES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </div>
              <div><label className="text-xs font-semibold text-gray-700 mb-1 block">Deskripsi</label><textarea rows={2} value={uDesc} onChange={(e) => setUDesc(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm" /></div>
              <button type="submit" className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-white font-semibold text-sm">Simpan Data Unit</button>
            </form>
          </div>
        </div>
      )}

      {detailBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f0a23]/55 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-3xl">
              <h3 className="font-bold text-lg text-gray-900">Detail Permintaan Booking</h3>
              <button onClick={() => setDetailBookingId(null)} className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div><div className="text-xs text-gray-500">Kode Booking</div><div className="text-lg font-extrabold text-brand">{detailBooking.booking_id}</div></div>
                <div className="flex flex-wrap justify-end gap-1.5">
                  <StatusBadge status={detailBooking.booking_status} />
                  {detailOverdueDays > 0 && <StatusBadge status="overdue" label={`Belum Dikembalikan (${detailOverdueDays} hari)`} />}
                </div>
              </div>
              {detailOverdueDays > 0 && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                  <AlarmClock className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    <strong>Batas waktu pengembalian sudah lewat ({detailBooking.end_date}).</strong> Unit belum ditandai dikembalikan. Hubungi customer atau tekan &ldquo;Dikembalikan&rdquo; setelah unit kembali.
                  </span>
                </div>
              )}
              {detailConflict && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                  <strong>Peringatan Double Booking (BR-06):</strong> Unit ini sudah dikonfirmasi pada {detailConflict.start_date} s/d {detailConflict.end_date} oleh {detailConflict.customer_name} ({detailConflict.booking_id}).
                </div>
              )}
              <div className="bg-surface rounded-2xl p-4 text-sm space-y-2 border border-gray-100">
                <div className="flex justify-between"><span className="text-gray-500">Pelanggan</span><span className="font-semibold">{detailBooking.customer_name} ({detailBooking.phone_number})</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Unit</span><span className="font-semibold">{detailUnit ? detailUnit.unit_name : detailBooking.unit_id}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Periode</span><span className="font-semibold">{detailBooking.start_date} s/d {detailBooking.end_date} ({detailBooking.duration} hari)</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Lokasi</span><span className="font-semibold">{detailBooking.pickup_location || "-"}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Catatan</span><span className="text-right">{detailBooking.notes || "-"}</span></div>
                <div className="flex justify-between pt-2 border-t border-gray-200"><span className="font-bold">Estimasi Biaya</span><span className="font-extrabold text-brand">{formatRupiah(detailBooking.estimated_price)}</span></div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button onClick={() => { if (updateBookingStatus(detailBooking.booking_id, "Confirmed").ok) setDetailBookingId(null); }} className="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">Konfirmasi</button>
                <button onClick={() => { updateBookingStatus(detailBooking.booking_id, "Completed"); setDetailBookingId(null); }} className="py-2 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-semibold">Dikembalikan</button>
                <button onClick={() => { updateBookingStatus(detailBooking.booking_id, "Rejected"); setDetailBookingId(null); }} className="py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold">Tolak</button>
                <button onClick={() => { updateBookingStatus(detailBooking.booking_id, "Cancelled"); setDetailBookingId(null); }} className="py-2 rounded-xl bg-gray-600 hover:bg-gray-700 text-white text-xs font-semibold">Batalkan</button>
              </div>
              <a
                href={buildWhatsAppUrl(business.wa_number, business.business_name, detailBooking, detailUnit ? detailUnit.unit_name : detailBooking.unit_id)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" /> Hubungi Pelanggan via WhatsApp
              </a>
              <div>
                <h4 className="text-xs font-bold text-gray-900 mb-2">Riwayat Status (BR-09)</h4>
                <div className="space-y-2 border-l-2 border-purple-200 pl-3">
                  {(detailBooking.history || []).map((h, i) => (
                    <div key={i} className="text-xs">
                      <span className="font-bold text-gray-900">{getStatusLabel(h.status)}</span>
                      <span className="text-gray-400"> &bull; {h.time}</span>
                      <div className="text-gray-600">{h.note}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

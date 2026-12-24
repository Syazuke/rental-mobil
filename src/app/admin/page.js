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
  ExternalLink,
  FileSpreadsheet,
  Hourglass,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Plus,
  Settings,
  Tags,
  Wrench,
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
import { buildReportRows, downloadBookingReport } from "@/lib/report";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";
import StatusBadge from "@/components/StatusBadge";
const PRESET_IMAGES = [
  { label: "Sedan Silver (Mercedes)", value: "/images/mercedes-sedan.jpg" },
  { label: "SUV Putih (Porsche)", value: "/images/porsche-suv.jpg" },
  { label: "Sport Coupe Abu-abu", value: "/images/sport-coupe.jpg" },
  { label: "Hatchback Biru (Toyota)", value: "/images/toyota-hatchback.jpg" },
  { label: "Luxury MPV Hitam", value: "/images/luxury-mpv.jpg" },
];

const CHART_TOOLTIP = {
  contentStyle: { backgroundColor: "#1b1b20", border: "1px solid rgba(212,175,55,0.35)", borderRadius: 12, color: "#f4f4f5" },
  labelStyle: { color: "#e4e4e7" },
  itemStyle: { color: "#f4f4f5" },
};
const CHART_TICK = { fontSize: 11, fill: "#a1a1aa" };
const CHART_GRID = "rgba(255,255,255,0.08)";
const CHART_LEGEND = { fontSize: 11, color: "#d4d4d8" };

export default function AdminDashboardPage() {
  const router = useRouter();
  const {
    business,
    categories,
    units,
    bookings,
    getCategoryName,
    updateBookingStatus,
    setVehicleRepaired,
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
  const reportPreviewRows = useMemo(() => buildReportRows(bookings, units), [bookings, units]);
  const reportGreenCount = reportPreviewRows.filter((r) => r.green).length;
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

  function exportReport() {
    try {
      const summary = downloadBookingReport({
        bookings,
        units,
        businessName: business.business_name,
      });
      showToast(`Laporan Excel berhasil diunduh (${summary.green} baris hijau, ${summary.total - summary.green} baris putih).`);
    } catch (err) {
      showToast("Gagal mengunduh laporan. Silakan coba lagi.", "error");
    }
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
    <div className="min-h-screen bg-[#08080a] flex flex-col lg:flex-row">

      <aside className="lg:w-max lg:min-w-64 bg-[#0b0b0d] border-b lg:border-b-0 lg:border-r border-brand/20 text-zinc-100 flex flex-col shrink-0">
        <div className="p-5 flex items-center gap-2.5 border-b border-white/10">
          <img
            src="/images/logo-arshakarentcar.jpeg"
            alt="Logo cv.arshakarentcar"
            className="w-10 h-10 rounded-full object-cover ring-1 ring-brand/50"
          />
          <div>
            <div className="font-bold text-sm leading-tight">{business.business_name}</div>
            <div className="text-[11px] text-brand">Admin Dashboard</div>
          </div>
        </div>
        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {navItems.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`w-fit lg:w-full shrink-0 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${tab === id ? "bg-brand text-black font-bold shadow-lg shadow-brand/20" : "text-zinc-300 hover:bg-white/10 hover:text-white"}`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
              {id === "bookings" && (pendingCount > 0 || overdueCount > 0) && (
                <span className="ml-auto flex items-center gap-1">
                  {pendingCount > 0 && (
                    <span className={`px-1.5 py-0.5 text-[10px] rounded-full font-bold ${tab === id ? "bg-black text-brand" : "bg-accent text-black"}`}>{pendingCount}</span>
                  )}
                  {overdueCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-red-500 text-white font-bold" title="Booking terlambat">{overdueCount}</span>
                  )}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="mt-auto p-3 border-t border-white/10 flex lg:flex-col gap-1">
          <Link href="/" className="lg:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm text-zinc-300 hover:bg-white/10 hover:text-white lg:whitespace-nowrap">
            <ExternalLink className="w-4 h-4" /><span>Lihat Website</span>
          </Link>
          <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm text-zinc-300 hover:bg-white/10 hover:text-white text-left">
            <LogOut className="w-4 h-4" /><span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="w-full">
          {overdueBookings.length > 0 && (
            <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 sm:p-5">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center shrink-0">
                  <BellRing className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-bold text-red-300">Notifikasi Keterlambatan Pengembalian</h2>
                    <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold">{overdueBookings.length} unit terlambat</span>
                  </div>
                  <p className="text-xs text-red-300/80 mt-1">
                    Customer berikut sudah melewati batas waktu sewa dan belum mengembalikan unit.
                  </p>
                  <div className="mt-3 space-y-2">
                    {overdueBookings.map(({ booking: b, days }) => {
                      const unit = units.find((x) => x.unit_id === b.unit_id);
                      return (
                        <div key={b.booking_id} className="bg-surface rounded-xl border border-red-500/20 p-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-sm text-zinc-100">{b.customer_name}</span>
                              <StatusBadge status="overdue" label={`Belum Dikembalikan (${days} hari)`} />
                            </div>
                            <div className="text-xs text-zinc-400 mt-1.5">
                              {unit ? unit.unit_name : b.unit_id} &bull; {b.booking_id} &bull; Jatuh tempo {b.end_date}
                            </div>
                            <div className="text-xs text-zinc-400 mt-0.5">{b.phone_number}</div>
                          </div>
                          <div className="flex flex-wrap gap-2 shrink-0">
                            <a
                              href={buildWhatsAppUrl(business.wa_number, business.business_name, b, unit ? unit.unit_name : b.unit_id)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-2 rounded-lg bg-accent-soft text-accent border border-accent/30 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-accent/20 transition"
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
                    Estimasi pendapatan terkonfirmasi: <strong className="text-brand">{formatRupiah(estRevenue)}</strong> &bull; Utilisasi armada saat ini: <strong>{utilPct}%</strong>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <button onClick={() => openUnitModal()} className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-black text-xs sm:text-sm font-semibold inline-flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Tambah Unit
                  </button>
                  <button onClick={() => setTab("bookings")} className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2">
                    <Clock className="w-4 h-4" /> Menunggu Konfirmasi ({pendingCount})
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: "Total Unit", val: units.length, sub: "Terdaftar di katalog", icon: CarFront, cls: "bg-elevated text-zinc-200" },
                  { label: "Unit Tersedia", val: availableUnits, sub: "Siap dipesan", icon: CheckCircle2, cls: "bg-accent-soft text-accent" },
                  { label: "Disewa", val: rentedUnits, sub: `${utilPct}% dari total armada`, icon: KeyRound, cls: "bg-brand-soft text-brand" },
                  { label: "Total Booking", val: bookings.length, sub: "Semua status", icon: CalendarRange, cls: "bg-brand-soft text-brand" },
                  { label: "Menunggu Konfirmasi", val: pendingCount, sub: "Perlu tindak lanjut", icon: Hourglass, cls: "bg-brand-soft text-brand" },
                  { label: "Booking Dikembalikan", val: completedCount, sub: "Transaksi selesai", icon: BadgeCheck, cls: "bg-accent-soft text-accent" },
                ].map(({ label, val, sub, icon: Icon, cls }) => (
                  <div key={label} className="bg-surface rounded-2xl p-5 border border-white/10 card-shadow flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${cls}`}><Icon className="w-6 h-6" /></div>
                    <div>
                      <div className="text-xs font-medium text-zinc-400">{label}</div>
                      <div className="text-2xl sm:text-3xl font-extrabold text-zinc-100 leading-tight">{val}</div>
                      <div className="text-[11px] text-zinc-500">{sub}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-surface rounded-2xl p-5 sm:p-6 border border-white/10 card-shadow">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                      <h3 className="font-bold text-base text-zinc-100">Diagram Ringkasan Operasional &amp; Estimasi Pendapatan</h3>
                      <p className="text-xs text-zinc-400">Perbandingan estimasi nilai transaksi &amp; jumlah booking per status</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-brand-soft text-brand text-[11px] font-semibold">Live Data</span>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={opsSummary}>
                        <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
                        <XAxis dataKey="status" tick={CHART_TICK} />
                        <YAxis yAxisId="left" tick={CHART_TICK} tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(1)} jt` : v)} />
                        <YAxis yAxisId="right" orientation="right" allowDecimals={false} tick={CHART_TICK} />
                        <Tooltip {...CHART_TOOLTIP} formatter={(value, name) => (name === "Estimasi Nilai (Rp)" ? formatRupiah(value) : `${value} transaksi`)} />
                        <Legend wrapperStyle={CHART_LEGEND} />
                        <Bar yAxisId="left" dataKey="nilai" name="Estimasi Nilai (Rp)" radius={[10, 10, 0, 0]} maxBarThickness={46}>
                          {opsSummary.map((entry) => (
                            <Cell key={entry.status} fill={entry.color} />
                          ))}
                        </Bar>
                        <Line yAxisId="right" type="monotone" dataKey="jumlah" name="Jumlah Booking" stroke="#D4AF37" strokeWidth={2.5} dot={{ r: 4, fill: "#D4AF37" }} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-4 bg-surface rounded-2xl p-5 sm:p-6 border border-white/10 card-shadow">
                  <h3 className="font-bold text-base text-zinc-100">Distribusi Status Booking</h3>
                  <p className="text-xs text-zinc-400 mb-4">Proporsi seluruh permintaan sewa</p>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={opsSummary} dataKey="jumlah" nameKey="status" innerRadius={50} outerRadius={80} paddingAngle={3}>
                          {opsSummary.map((entry) => (
                            <Cell key={entry.status} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip {...CHART_TOOLTIP} />
                        <Legend wrapperStyle={CHART_LEGEND} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-surface rounded-2xl p-5 sm:p-6 border border-white/10 card-shadow">
                  <h3 className="font-bold text-base text-zinc-100">Status Armada per Kategori</h3>
                  <p className="text-xs text-zinc-400 mb-4">Unit tersedia dibanding disewa / nonaktif</p>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={fleetByCategory} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
                        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: "#a1a1aa" }} />
                        <YAxis dataKey="kategori" type="category" width={85} tick={CHART_TICK} />
                        <Tooltip {...CHART_TOOLTIP} />
                        <Legend wrapperStyle={CHART_LEGEND} />
                        <Bar dataKey="tersedia" name="Tersedia" stackId="a" fill="#14B8A6" radius={[0, 4, 4, 0]} />
                        <Bar dataKey="sibuk" name="Disewa / Nonaktif" stackId="a" fill="#D4AF37" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-surface rounded-2xl p-5 sm:p-6 border border-white/10 card-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-base text-zinc-100">Aktivitas Pemesanan Terbaru</h3>
                      <p className="text-xs text-zinc-400">Klik baris untuk konfirmasi atau lihat riwayat status</p>
                    </div>
                    <button onClick={() => setTab("bookings")} className="text-xs font-semibold text-brand hover:underline">Lihat semua &rarr;</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-xs text-zinc-400 border-b border-white/10">
                          <th className="pb-2.5">Kode</th>
                          <th className="pb-2.5">Pelanggan</th>
                          <th className="pb-2.5">Unit</th>
                          <th className="pb-2.5 text-right">Estimasi</th>
                          <th className="pb-2.5 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {bookings.slice(0, 5).map((b) => {
                          const u = units.find((x) => x.unit_id === b.unit_id);
                          const lateDays = getOverdueDays(b, now);
                          return (
                            <tr key={b.booking_id} onClick={() => setDetailBookingId(b.booking_id)} className="hover:bg-white/5 cursor-pointer transition">
                              <td className="py-3 font-semibold text-xs text-brand whitespace-nowrap">{b.booking_id}</td>
                              <td className="py-3 font-medium text-zinc-100 whitespace-nowrap">{b.customer_name}</td>
                              <td className="py-3 text-zinc-400 text-xs">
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
                  <h1 className="text-2xl font-extrabold text-zinc-100">Manajemen Unit</h1>
                  <p className="text-sm text-zinc-400">Tambah, ubah, nonaktifkan, atau perbarui status ketersediaan unit.</p>
                </div>
                <button onClick={() => openUnitModal()} className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-black text-sm font-semibold inline-flex items-center gap-2 w-fit">
                  <Plus className="w-4 h-4" /> Tambah Unit Baru
                </button>
              </div>
              <div className="bg-surface rounded-2xl border border-white/10 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-elevated text-left text-xs text-zinc-400">
                    <tr><th className="px-5 py-3.5">Unit</th><th className="px-5 py-3.5">Kategori</th><th className="px-5 py-3.5">Harga / Hari</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5 text-right">Aksi</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {units.map((u) => (
                      <tr key={u.unit_id} className="hover:bg-white/5">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <img src={u.image_url} alt="" className="w-14 h-10 rounded-lg object-cover bg-elevated" />
                            <div>
                              <div className="font-bold text-zinc-100">{u.unit_name}</div>
                              <div className="text-xs text-zinc-400">{u.unit_id} &bull; {u.transmission}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-zinc-400">{getCategoryName(u.category_id)}</td>
                        <td className="px-5 py-3.5 font-semibold text-brand">{formatRupiah(u.price)}</td>
                        <td className="px-5 py-3.5"><StatusBadge status={u.active ? u.availability_status : "inactive"} /></td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1.5">
                          <button onClick={() => openUnitModal(u)} className="px-3 py-1.5 rounded-lg bg-brand-soft text-brand text-xs font-semibold hover:bg-brand hover:text-black transition">Edit</button>
                          <button onClick={() => toggleUnitActive(u.unit_id)} className="px-3 py-1.5 rounded-lg bg-elevated text-zinc-300 text-xs font-semibold hover:bg-white/10 transition">{u.active ? "Nonaktifkan" : "Aktifkan"}</button>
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
                <h1 className="text-2xl font-extrabold text-zinc-100">Manajemen Booking</h1>
                <p className="text-sm text-zinc-400">Dilengkapi deteksi benturan jadwal (BR-06) dan riwayat perubahan status (BR-09).</p>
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
                          : "bg-brand text-black"
                        : t === "Belum Dikembalikan"
                        ? "bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20"
                        : "bg-surface text-zinc-300 border border-white/10 hover:bg-brand-soft"
                    }`}
                  >
                    {t}{t === "Belum Dikembalikan" && overdueCount > 0 ? ` (${overdueCount})` : ""}
                  </button>
                ))}
              </div>
              <div className="bg-surface rounded-2xl border border-white/10 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-elevated text-left text-xs text-zinc-400">
                    <tr><th className="px-5 py-3.5">Kode</th><th className="px-5 py-3.5">Pelanggan</th><th className="px-5 py-3.5">Unit &amp; Jadwal</th><th className="px-5 py-3.5">Estimasi</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5 text-right">Aksi</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredBookings.map((b) => {
                      const u = units.find((x) => x.unit_id === b.unit_id);
                      const lateDays = getOverdueDays(b, now);
                      return (
                        <tr key={b.booking_id} className={`hover:bg-white/5 ${lateDays > 0 ? "bg-red-500/[0.06]" : ""}`}>
                          <td className="px-5 py-3.5 font-bold text-xs text-brand">{b.booking_id}</td>
                          <td className="px-5 py-3.5">
                            <div className="font-semibold text-zinc-100">{b.customer_name}</div>
                            <div className="text-xs text-zinc-400">{b.phone_number}</div>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="font-medium text-zinc-200">{u ? u.unit_name : b.unit_id}</div>
                            <div className="text-xs text-zinc-400">{b.start_date} s/d {b.end_date} ({b.duration} hari)</div>
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-zinc-100">{formatRupiah(b.estimated_price)}</td>
                          <td className="px-5 py-3.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <StatusBadge status={b.booking_status} />
                              {lateDays > 0 && <StatusBadge status="overdue" label={`Belum Dikembalikan (${lateDays} hari)`} />}
                              {b.booking_status === "Completed" && (
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                    b.vehicle_repaired
                                      ? "bg-accent-soft text-accent border-accent/30"
                                      : "bg-brand-soft text-brand border-brand/30"
                                  }`}
                                >
                                  {b.vehicle_repaired ? "Sudah Diperbaiki" : "Belum Diperbaiki"}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <button onClick={() => setDetailBookingId(b.booking_id)} className="px-3 py-1.5 rounded-lg bg-brand-soft text-brand text-xs font-semibold hover:bg-brand hover:text-black transition">Kelola</button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredBookings.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-5 py-10 text-center text-sm text-zinc-400">Tidak ada booking untuk filter ini.</td>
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
                <h1 className="text-2xl font-extrabold text-zinc-100">Manajemen Kategori</h1>
                <p className="text-sm text-zinc-400">Kelola kategori kendaraan yang tampil di filter katalog.</p>
              </div>
              <form onSubmit={handleAddCategory} className="bg-surface rounded-2xl p-5 border border-white/10 mb-6 flex flex-col sm:flex-row gap-3">
                <input value={catName} onChange={(e) => setCatName(e.target.value)} required placeholder="Nama kategori baru (mis. Hatchback)" className="flex-1 px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" />
                <input value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Deskripsi singkat" className="flex-1 px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" />
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-brand text-black text-sm font-semibold">Tambah</button>
              </form>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((c) => {
                  const count = units.filter((u) => u.category_id === c.category_id).length;
                  return (
                    <div key={c.category_id} className="bg-surface rounded-2xl p-5 border border-white/10">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-bold text-zinc-100">{c.category_name}</h3>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-soft text-brand">{count} unit</span>
                      </div>
                      <p className="text-xs text-zinc-400">{c.description || "-"}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "content" && (
            <div>
              <div className="mb-6">
                <h1 className="text-2xl font-extrabold text-zinc-100">Manajemen Konten Bisnis</h1>
                <p className="text-sm text-zinc-400">Perubahan akan langsung memperbarui header, hero, kontak, dan footer website publik.</p>
              </div>
              <form onSubmit={handleSaveBusiness} className="bg-surface rounded-2xl p-6 border border-white/10 space-y-4 w-full">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Nama Bisnis</label><input value={bForm.business_name} onChange={(e) => setBForm({ ...bForm, business_name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
                  <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Nomor WhatsApp (62...)</label><input value={bForm.wa_number} onChange={(e) => setBForm({ ...bForm, wa_number: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Telepon Tampilan</label><input value={bForm.phone} onChange={(e) => setBForm({ ...bForm, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
                  <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Email</label><input value={bForm.email} onChange={(e) => setBForm({ ...bForm, email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
                </div>
                <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Alamat Lengkap</label><input value={bForm.address} onChange={(e) => setBForm({ ...bForm, address: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
                <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Headline Hero Beranda</label><input value={bForm.tagline} onChange={(e) => setBForm({ ...bForm, tagline: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
                <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Jam Operasional</label><input value={bForm.hours} onChange={(e) => setBForm({ ...bForm, hours: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
                <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Deskripsi Singkat Footer</label><textarea rows={2} value={bForm.description} onChange={(e) => setBForm({ ...bForm, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
                <button type="submit" className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-black font-semibold text-sm">Simpan Perubahan Konten</button>
              </form>
            </div>
          )}

          {tab === "reports" && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-2xl font-extrabold text-zinc-100">Laporan Pemesanan</h1>
                  <p className="text-sm text-zinc-400">Ringkasan jumlah transaksi dan estimasi pendapatan berdasarkan status.</p>
                </div>
                <button onClick={exportReport} className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-black text-sm font-semibold inline-flex items-center gap-2 w-fit">
                  <FileSpreadsheet className="w-4 h-4" /> Export Laporan (Excel)
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                <div className="bg-surface rounded-2xl p-5 border border-white/10">
                  <div className="text-xs text-zinc-400 mb-1">Total Estimasi Pendapatan (Dikonfirmasi + Dikembalikan)</div>
                  <div className="text-2xl font-extrabold text-brand">{formatRupiah(estRevenue)}</div>
                </div>
                <div className="bg-surface rounded-2xl p-5 border border-white/10">
                  <div className="text-xs text-zinc-400 mb-1">Total Seluruh Pemesanan</div>
                  <div className="text-2xl font-extrabold text-zinc-100">{bookings.length} transaksi</div>
                </div>
                <div className="bg-surface rounded-2xl p-5 border border-white/10">
                  <div className="text-xs text-zinc-400 mb-1">Tingkat Penyelesaian</div>
                  <div className="text-2xl font-extrabold text-accent">{bookings.length ? Math.round((completedCount / bookings.length) * 100) : 0}%</div>
                </div>
                <div className="bg-surface rounded-2xl p-5 border border-accent/25">
                  <div className="text-xs text-zinc-400 mb-1">Selesai &amp; Sudah Diperbaiki</div>
                  <div className="text-2xl font-extrabold text-accent">{reportGreenCount} transaksi</div>
                </div>
              </div>

              <div className="bg-surface rounded-2xl border border-white/10 overflow-hidden mb-6">
                <div className="p-5 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-sm text-zinc-100">Pratinjau Laporan</h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      Baris <span className="text-accent font-semibold">teal</span> = sewa sudah selesai dan kendaraan sudah diperbaiki; baris lainnya belum.
                      Di file Excel, baris ini diberi warna <span className="text-accent font-semibold">hijau</span> dan sisanya <span className="text-zinc-200 font-semibold">putih</span>.
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-[11px] text-zinc-400 shrink-0">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 rounded-sm bg-accent-soft border border-accent/40" /> Selesai &amp; Diperbaiki
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 rounded-sm bg-elevated border border-white/20" /> Belum Selesai
                    </span>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-elevated text-left text-zinc-400">
                      <tr>
                        <th className="px-4 py-3">No</th>
                        <th className="px-4 py-3">Kode Booking</th>
                        <th className="px-4 py-3">Pelanggan</th>
                        <th className="px-4 py-3">Unit</th>
                        <th className="px-4 py-3">Mulai</th>
                        <th className="px-4 py-3">Selesai</th>
                        <th className="px-4 py-3">Durasi</th>
                        <th className="px-4 py-3 text-right">Estimasi Biaya</th>
                        <th className="px-4 py-3">Status Sewa</th>
                        <th className="px-4 py-3">Status Perbaikan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {reportPreviewRows.map((r) => (
                        <tr
                          key={r.booking_id}
                          className={r.green ? "bg-accent-soft/60 text-zinc-100" : "text-zinc-300 hover:bg-white/[0.03]"}
                        >
                          <td className="px-4 py-2.5 text-center font-semibold">{r.no}</td>
                          <td className="px-4 py-2.5 font-bold whitespace-nowrap text-zinc-100">{r.booking_id}</td>
                          <td className="px-4 py-2.5 font-semibold whitespace-nowrap text-zinc-100">{r.customer_name}</td>
                          <td className="px-4 py-2.5">{r.unit_name}</td>
                          <td className="px-4 py-2.5 whitespace-nowrap">{r.start_date}</td>
                          <td className="px-4 py-2.5 whitespace-nowrap">{r.end_date}</td>
                          <td className="px-4 py-2.5 text-center whitespace-nowrap">{r.duration} hari</td>
                          <td className="px-4 py-2.5 text-right font-semibold whitespace-nowrap text-brand">{formatRupiah(r.estimated_price)}</td>
                          <td className={`px-4 py-2.5 font-bold whitespace-nowrap ${r.green ? "text-accent" : "text-zinc-400"}`}>{r.rental_status}</td>
                          <td className={`px-4 py-2.5 font-bold whitespace-nowrap ${r.green ? "text-accent" : "text-zinc-400"}`}>{r.repair_status}</td>
                        </tr>
                      ))}
                      {reportPreviewRows.length === 0 && (
                        <tr>
                          <td colSpan={10} className="px-4 py-8 text-center text-zinc-400">Belum ada data pemesanan untuk dilaporkan.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-surface rounded-2xl p-5 border border-white/10">
                <h3 className="font-bold text-sm text-zinc-100 mb-4">Jumlah Booking Berdasarkan Status</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {BOOKING_STATUS_GROUPS.map((group) => (
                    <div key={group.label} className="bg-surface rounded-xl p-3.5 text-center border border-white/10">
                      <div className="mb-1 flex justify-center"><StatusBadge status={group.statuses[0]} /></div>
                      <div className="text-2xl font-extrabold text-zinc-100">{bookings.filter((b) => group.statuses.includes(b.booking_status)).length}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {unitModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-surface border border-brand/20 rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-surface border-b border-white/10 px-6 py-4 flex items-center justify-between rounded-t-3xl">
              <h3 className="font-bold text-lg text-zinc-100">{unitModal.unit ? "Edit Data Unit" : "Tambah Unit Baru"}</h3>
              <button onClick={() => setUnitModal({ open: false, unit: null })} className="w-9 h-9 rounded-full bg-elevated hover:bg-white/10 flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveUnit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Nama Unit *</label><input required value={uName} onChange={(e) => setUName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
                <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Kategori *</label><select value={uCat} onChange={(e) => setUCat(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm">{categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}</select></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Harga per Hari (Rp) *</label><input type="number" min={50000} step={10000} required value={uPrice} onChange={(e) => setUPrice(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
                <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Status Ketersediaan</label><select value={uStatus} onChange={(e) => setUStatus(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm"><option value="available">Tersedia</option><option value="rented">Disewa</option><option value="maintenance">Perawatan</option></select></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Transmisi</label><select value={uTrans} onChange={(e) => setUTrans(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-elevated border border-white/10 text-sm"><option value="Otomatis">Otomatis</option><option value="Manual">Manual</option></select></div>
                <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Bahan Bakar</label><input value={uFuel} onChange={(e) => setUFuel(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
                <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Kursi</label><input type="number" min={2} max={15} value={uSeats} onChange={(e) => setUSeats(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-300 mb-1 block">Foto Studio Preset</label>
                <select value={uImg} onChange={(e) => setUImg(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm">
                  {PRESET_IMAGES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </div>
              <div><label className="text-xs font-semibold text-zinc-300 mb-1 block">Deskripsi</label><textarea rows={2} value={uDesc} onChange={(e) => setUDesc(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" /></div>
              <button type="submit" className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-black font-semibold text-sm">Simpan Data Unit</button>
            </form>
          </div>
        </div>
      )}

      {detailBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-surface border border-brand/20 rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-surface border-b border-white/10 px-6 py-4 flex items-center justify-between rounded-t-3xl">
              <h3 className="font-bold text-lg text-zinc-100">Detail Permintaan Booking</h3>
              <button onClick={() => setDetailBookingId(null)} className="w-9 h-9 rounded-full bg-elevated hover:bg-white/10 flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div><div className="text-xs text-zinc-400">Kode Booking</div><div className="text-lg font-extrabold text-brand">{detailBooking.booking_id}</div></div>
                <div className="flex flex-wrap justify-end gap-1.5">
                  <StatusBadge status={detailBooking.booking_status} />
                  {detailOverdueDays > 0 && <StatusBadge status="overdue" label={`Belum Dikembalikan (${detailOverdueDays} hari)`} />}
                </div>
              </div>
              {detailOverdueDays > 0 && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-start gap-2">
                  <AlarmClock className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    <strong>Batas waktu pengembalian sudah lewat ({detailBooking.end_date}).</strong> Unit belum ditandai dikembalikan. Hubungi customer atau tekan &ldquo;Dikembalikan&rdquo; setelah unit kembali.
                  </span>
                </div>
              )}
              {detailConflict && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
                  <strong>Peringatan Double Booking (BR-06):</strong> Unit ini sudah dikonfirmasi pada {detailConflict.start_date} s/d {detailConflict.end_date} oleh {detailConflict.customer_name} ({detailConflict.booking_id}).
                </div>
              )}
              <div className="bg-surface rounded-2xl p-4 text-sm space-y-2 border border-white/10">
                <div className="flex justify-between"><span className="text-zinc-400">Pelanggan</span><span className="font-semibold">{detailBooking.customer_name} ({detailBooking.phone_number})</span></div>
                <div className="flex justify-between"><span className="text-zinc-400">Unit</span><span className="font-semibold">{detailUnit ? detailUnit.unit_name : detailBooking.unit_id}</span></div>
                <div className="flex justify-between"><span className="text-zinc-400">Periode</span><span className="font-semibold">{detailBooking.start_date} s/d {detailBooking.end_date} ({detailBooking.duration} hari)</span></div>
                <div className="flex justify-between"><span className="text-zinc-400">Lokasi</span><span className="font-semibold">{detailBooking.pickup_location || "-"}</span></div>
                <div className="flex justify-between"><span className="text-zinc-400">Catatan</span><span className="text-right">{detailBooking.notes || "-"}</span></div>
                <div className="flex justify-between pt-2 border-t border-white/10"><span className="font-bold">Estimasi Biaya</span><span className="font-extrabold text-brand">{formatRupiah(detailBooking.estimated_price)}</span></div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button onClick={() => { if (updateBookingStatus(detailBooking.booking_id, "Confirmed").ok) setDetailBookingId(null); }} className="py-2 rounded-xl bg-accent hover:bg-accent-hover text-black text-xs font-semibold">Konfirmasi</button>
                <button onClick={() => updateBookingStatus(detailBooking.booking_id, "Completed")} className="py-2 rounded-xl bg-brand hover:bg-brand-hover text-black text-xs font-semibold">Dikembalikan</button>
                <button onClick={() => { updateBookingStatus(detailBooking.booking_id, "Rejected"); setDetailBookingId(null); }} className="py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold">Tolak</button>
                <button onClick={() => { updateBookingStatus(detailBooking.booking_id, "Cancelled"); setDetailBookingId(null); }} className="py-2 rounded-xl bg-zinc-700 hover:bg-zinc-600 text-white text-xs font-semibold">Batalkan</button>
              </div>

              {detailBooking.booking_status === "Completed" ? (
                <div
                  className={`p-4 rounded-2xl border ${
                    detailBooking.vehicle_repaired
                      ? "bg-accent-soft border-accent/30"
                      : "bg-brand-soft border-brand/30"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                    <div className="flex items-start gap-2.5">
                      <Wrench className={`w-4 h-4 mt-0.5 shrink-0 ${detailBooking.vehicle_repaired ? "text-accent" : "text-brand"}`} />
                      <div>
                        <div className="text-sm font-bold text-zinc-100">Status Perbaikan Kendaraan</div>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          {detailBooking.vehicle_repaired
                            ? "Kendaraan sudah diperbaiki. Baris laporan Excel akan berwarna hijau."
                            : "Sewa sudah selesai, tetapi kendaraan belum ditandai diperbaiki. Baris laporan Excel masih putih."}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setVehicleRepaired(detailBooking.booking_id, !detailBooking.vehicle_repaired)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition ${
                        detailBooking.vehicle_repaired
                          ? "bg-elevated text-zinc-200 border border-white/10 hover:bg-white/10"
                          : "bg-accent hover:bg-accent-hover text-black"
                      }`}
                    >
                      {detailBooking.vehicle_repaired ? "Batalkan Tanda Perbaikan" : "Tandai Sudah Diperbaiki"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-elevated border border-white/10 text-xs text-zinc-400 flex items-start gap-2">
                  <Wrench className="w-4 h-4 mt-0.5 shrink-0 text-zinc-500" />
                  <span>Tandai booking sebagai <strong className="text-zinc-200">Dikembalikan</strong> terlebih dahulu, lalu Anda dapat menandai kendaraan sudah diperbaiki agar baris laporan berwarna hijau.</span>
                </div>
              )}
              <a
                href={buildWhatsAppUrl(business.wa_number, business.business_name, detailBooking, detailUnit ? detailUnit.unit_name : detailBooking.unit_id)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-xl bg-accent-soft text-accent border border-accent/30 text-xs font-bold flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" /> Hubungi Pelanggan via WhatsApp
              </a>
              <div>
                <h4 className="text-xs font-bold text-zinc-100 mb-2">Riwayat Status (BR-09)</h4>
                <div className="space-y-2 border-l-2 border-brand/30 pl-3">
                  {(detailBooking.history || []).map((h, i) => (
                    <div key={i} className="text-xs">
                      <span className="font-bold text-zinc-100">{getStatusLabel(h.status)}</span>
                      <span className="text-zinc-500"> &bull; {h.time}</span>
                      <div className="text-zinc-400">{h.note}</div>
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

"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SearchX } from "lucide-react";
import { useRental } from "@/context/RentalContext";
import { formatRupiah } from "@/lib/format";
import VehicleCard from "@/components/VehicleCard";

function KendaraanContent() {
  const sp = useSearchParams();
  const { categories, units, getCategoryName } = useRental();

  const [query, setQuery] = useState(sp.get("q") || "");
  const [catId, setCatId] = useState(sp.get("kategori") || "all");
  const [maxPrice, setMaxPrice] = useState(2500000);
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return units.filter((u) => {
      if (!u.active) return false;
      if (catId !== "all" && String(u.category_id) !== catId) return false;
      if (q && !`${u.unit_name} ${u.description} ${getCategoryName(u.category_id)} ${u.service_type}`.toLowerCase().includes(q)) return false;
      if (u.price > maxPrice) return false;
      if (onlyAvailable && u.availability_status !== "available") return false;
      return true;
    });
  }, [units, query, catId, maxPrice, onlyAvailable, getCategoryName]);

  function resetFilters() {
    setQuery("");
    setCatId("all");
    setMaxPrice(2500000);
    setOnlyAvailable(false);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-2">Pilih jenis kendaraan</h1>
        <p className="text-sm text-gray-500">Temukan armada sesuai kategori, anggaran harian, dan ketersediaan unit.</p>
      </div>

      <div className="flex flex-wrap justify-center gap-2.5 mb-7">
        <button onClick={() => setCatId("all")} className={`px-5 py-2.5 rounded-full text-sm font-semibold transition ${catId === "all" ? "bg-brand text-white shadow-md" : "bg-surface text-gray-700 hover:bg-brand-soft border border-gray-200"}`}>
          Semua mobil
        </button>
        {categories.map((c) => (
          <button
            key={c.category_id}
            onClick={() => setCatId(String(c.category_id))}
            className={`px-5 py-2.5 rounded-full text-sm font-semibold transition ${catId === String(c.category_id) ? "bg-brand text-white shadow-md" : "bg-surface text-gray-700 hover:bg-brand-soft border border-gray-200"}`}
          >
            {c.category_name}
          </button>
        ))}
      </div>

      <div className="bg-surface rounded-2xl p-4 border border-gray-100 grid grid-cols-1 md:grid-cols-12 gap-4 items-center mb-8">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama mobil, kategori, atau layanan..." className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30" />
        </div>
        <div className="md:col-span-4">
          <div className="flex items-center justify-between gap-3 mb-2">
            <span className="text-xs font-medium text-gray-600">Maks. Harga</span>
            <span className="text-xs font-bold text-brand">{formatRupiah(maxPrice)}</span>
          </div>
          <input type="range" min={400000} max={2500000} step={50000} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full accent-[#5937e0]" />
        </div>
        <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
            <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} className="rounded accent-[#5937e0]" />
            <span>Hanya tersedia</span>
          </label>
          <button onClick={resetFilters} className="text-xs font-semibold text-gray-500 hover:text-brand">Reset</button>
        </div>
      </div>

      <div className="text-sm text-gray-500 mb-5">
        Menampilkan <strong className="text-gray-900">{filtered.length}</strong> unit kendaraan
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((u) => (
            <VehicleCard key={u.unit_id} unit={u} categoryName={getCategoryName(u.category_id)} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-surface rounded-3xl border border-dashed border-gray-200">
          <SearchX className="w-10 h-10 text-gray-400 mx-auto mb-3" />
          <h3 className="font-bold text-gray-900 mb-1">Unit tidak ditemukan</h3>
          <p className="text-sm text-gray-500 mb-4">Coba ubah kata kunci pencarian atau naikkan batas harga maksimal.</p>
          <button onClick={resetFilters} className="px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold">Reset Filter</button>
        </div>
      )}

      <div className="mt-14 bg-surface rounded-3xl p-6 sm:p-8 flex flex-wrap items-center justify-around gap-6 text-gray-800 font-extrabold text-lg tracking-wide opacity-80">
        <span>TOYOTA</span>
        <span className="italic font-serif text-xl">Ford</span>
        <span>MERCEDES</span>
        <span>Jeep</span>
        <span>BMW</span>
        <span>Audi</span>
      </div>
    </div>
  );
}

export default function KendaraanPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-gray-500">Memuat katalog...</div>}>
      <KendaraanContent />
    </Suspense>
  );
}

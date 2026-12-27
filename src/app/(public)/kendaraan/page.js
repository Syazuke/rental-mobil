"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SearchX } from "lucide-react";
import { useRental } from "@/context/RentalContext";
import { formatRupiah } from "@/lib/utils/format";
import {
  DEFAULT_MAX_PRICE,
  MIN_PRICE,
  PRICE_STEP,
} from "@/features/kendaraan/kendaraanFilters";
import VehicleCard from "@/features/kendaraan/VehicleCard";
import { KendaraanSkeleton } from "@/components/ui/Skeletons";

function KendaraanContent() {
  const sp = useSearchParams();
  const { categories, units, getCategoryName, loading } = useRental();

  const [query, setQuery] = useState(sp.get("q") || "");
  const [catId, setCatId] = useState(sp.get("kategori") || "all");
  const [maxPrice, setMaxPrice] = useState(DEFAULT_MAX_PRICE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return units.filter((u) => {
      if (!u.active) return false;
      if (catId !== "all" && String(u.category_id) !== catId) return false;
      if (
        q &&
        !`${u.unit_name} ${u.description} ${getCategoryName(u.category_id)} ${u.service_type}`
          .toLowerCase()
          .includes(q)
      )
        return false;
      if (maxPrice < DEFAULT_MAX_PRICE && (!u.price || u.price > maxPrice))
        return false;
      return true;
    });
  }, [units, query, catId, maxPrice, getCategoryName]);

  function resetFilters() {
    setQuery("");
    setCatId("all");
    setMaxPrice(DEFAULT_MAX_PRICE);
  }

  if (loading) return <KendaraanSkeleton />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-ink mb-2">
          Pilih kendaraan
        </h1>
        <p className="text-sm text-ink-muted">
          Temukan armada sesuai kategori dan anggaran harian Anda.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2.5 mb-7">
        <button
          onClick={() => setCatId("all")}
          className={`px-5 py-2.5 rounded-full text-sm font-semibold transition cursor-pointer ${catId === "all" ? "bg-brand text-brand-fg shadow-md" : "bg-surface text-ink-secondary hover:bg-brand-soft border border-line"}`}
        >
          Semua kendaraan
        </button>
        {categories.map((c) => (
          <button
            key={c.category_id}
            onClick={() => setCatId(String(c.category_id))}
            className={`px-5 py-2.5 rounded-full text-sm font-semibold transition cursor-pointer ${catId === String(c.category_id) ? "bg-brand text-brand-fg shadow-md" : "bg-surface text-ink-secondary hover:bg-brand-soft border border-line"}`}
          >
            {c.category_name}
          </button>
        ))}
      </div>

      <div className="bg-surface rounded-2xl p-4 border border-line grid grid-cols-1 md:grid-cols-12 gap-4 items-center mb-8 card-shadow">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama kendaraan, kategori, atau layanan..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-elevated border border-line text-ink placeholder:text-ink-subtle text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
          />
        </div>
        <div
          className={`md:col-span-4 ${units.some((u) => u.price > 0) ? "" : "invisible"}`}
        >
          <div className="flex items-center justify-between gap-3 mb-2">
            <span className="text-xs font-medium text-ink-muted">
              Maks. Harga
            </span>
            <span className="text-xs font-bold text-brand-text">
              {maxPrice < DEFAULT_MAX_PRICE
                ? formatRupiah(maxPrice)
                : "Semua harga"}
            </span>
          </div>
          <input
            type="range"
            min={MIN_PRICE}
            max={DEFAULT_MAX_PRICE}
            step={PRICE_STEP}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-[#d4af37]"
          />
        </div>
        <div className="md:col-span-3 flex items-center justify-end gap-3">
          <button
            onClick={resetFilters}
            className="text-xs font-semibold text-ink-muted hover:text-brand-text cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="text-sm text-ink-muted mb-5">
        Menampilkan <strong className="text-ink">{filtered.length}</strong> unit
        kendaraan
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((u) => (
            <VehicleCard
              key={u.unit_id}
              unit={u}
              categoryName={getCategoryName(u.category_id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-surface rounded-3xl border border-dashed border-line">
          <SearchX className="w-10 h-10 text-ink-subtle mx-auto mb-3" />
          <h3 className="font-bold text-ink mb-1">Unit tidak ditemukan</h3>
          <p className="text-sm text-ink-muted mb-4">
            Coba ubah kata kunci pencarian atau naikkan batas harga maksimal.
          </p>
          <button
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-sm font-semibold cursor-pointer"
          >
            Reset Filter
          </button>
        </div>
      )}
    </div>
  );
}

export default function KendaraanPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-sm text-ink-muted">
          Memuat katalog...
        </div>
      }
    >
      <KendaraanContent />
    </Suspense>
  );
}

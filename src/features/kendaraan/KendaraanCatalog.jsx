"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Bike, Car, Search, SearchX } from "lucide-react";
import { formatRupiah } from "@/lib/utils/format";
import {
  DEFAULT_MAX_PRICE,
  MIN_PRICE,
  PRICE_STEP,
  SEAT_FILTERS,
  collectServiceTypes,
  getVehicleGroup,
  matchesSeatFilter,
  matchesServiceType,
} from "@/features/kendaraan/kendaraanFilters";
import VehicleCard from "@/features/kendaraan/VehicleCard";

const GROUP_TABS = [
  { value: "all", label: "Semua kendaraan", icon: null },
  { value: "mobil", label: "Mobil", icon: Car },
  { value: "motor", label: "Motor", icon: Bike },
];

const SELECT_CLASS =
  "w-full px-3 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40";

const useSafeLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function KendaraanCatalog({
  categories = [],
  units = [],
  initialQuery = "",
  initialCategory = "all",
}) {
  const [query, setQuery] = useState(initialQuery);
  const [catId, setCatId] = useState(initialCategory);
  const [group, setGroup] = useState("all");
  const [transmission, setTransmission] = useState("all");
  const [seats, setSeats] = useState("all");
  const [serviceType, setServiceType] = useState("all");
  const [maxPrice, setMaxPrice] = useState(DEFAULT_MAX_PRICE);
  const cardRefs = useRef(new Map());
  const previousRectsRef = useRef(new Map());
  const flipPendingRef = useRef(false);

  function captureCardPositions() {
    const next = new Map();
    for (const [id, el] of cardRefs.current) {
      if (!el?.isConnected) continue;
      el.getAnimations?.().forEach((animation) => animation.cancel());
      next.set(id, el.getBoundingClientRect());
    }
    previousRectsRef.current = next;
    flipPendingRef.current = true;
  }

  function setCardRef(unitId) {
    return (el) => {
      if (el) cardRefs.current.set(unitId, el);
      else cardRefs.current.delete(unitId);
    };
  }

  const categoryNameById = useMemo(() => {
    const map = new Map();
    for (const category of categories) {
      map.set(String(category.category_id), category.category_name);
    }
    return map;
  }, [categories]);

  function getCategoryName(categoryId) {
    return categoryNameById.get(String(categoryId)) || "Lainnya";
  }

  const activeUnits = useMemo(() => units.filter((u) => u.active !== false), [units]);
  const serviceTypes = useMemo(() => collectServiceTypes(activeUnits), [activeUnits]);
  const transmissions = useMemo(() => {
    const set = new Set();
    for (const u of activeUnits) {
      if (u.transmission) set.add(u.transmission);
    }
    return [...set].sort();
  }, [activeUnits]);
  const hasPrices = activeUnits.some((u) => Number(u.price) > 0);

  const groupCounts = useMemo(() => {
    const counts = { all: activeUnits.length, mobil: 0, motor: 0 };
    for (const u of activeUnits) {
      counts[getVehicleGroup(getCategoryName(u.category_id))] += 1;
    }
    return counts;
  }, [activeUnits, categoryNameById]);

  const visibleCategories = useMemo(() => {
    return categories.filter((c) =>
      activeUnits.some(
        (u) =>
          String(u.category_id) === String(c.category_id) &&
          (group === "all" || getVehicleGroup(getCategoryName(u.category_id)) === group),
      ),
    );
  }, [categories, activeUnits, group, categoryNameById]);

  function changeGroup(nextGroup) {
    captureCardPositions();
    setGroup(nextGroup);
    if (catId !== "all") {
      const cat = categories.find((c) => String(c.category_id) === catId);
      if (!cat || (nextGroup !== "all" && getVehicleGroup(cat.category_name) !== nextGroup)) {
        setCatId("all");
      }
    }
  }

  function changeCategory(nextCategory) {
    captureCardPositions();
    setCatId(nextCategory);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeUnits.filter((u) => {
      const categoryName = getCategoryName(u.category_id);
      const unitGroup = getVehicleGroup(categoryName);
      if (group !== "all" && unitGroup !== group) return false;
      if (catId !== "all" && String(u.category_id) !== catId) return false;
      if (
        q &&
        !`${u.unit_name} ${u.description || ""} ${categoryName} ${u.service_type || ""}`
          .toLowerCase()
          .includes(q)
      )
        return false;
      if (transmission !== "all" && u.transmission !== transmission) return false;
      if (!matchesSeatFilter(u.seats, seats)) return false;
      if (!matchesServiceType(u.service_type, serviceType)) return false;
      if (maxPrice < DEFAULT_MAX_PRICE && Number(u.price) > maxPrice) return false;
      return true;
    });
  }, [
    activeUnits,
    query,
    catId,
    group,
    transmission,
    seats,
    serviceType,
    maxPrice,
    categoryNameById,
  ]);

  function resetFilters() {
    captureCardPositions();
    setQuery("");
    setCatId("all");
    setGroup("all");
    setTransmission("all");
    setSeats("all");
    setServiceType("all");
    setMaxPrice(DEFAULT_MAX_PRICE);
  }

  useSafeLayoutEffect(() => {
    if (!flipPendingRef.current) return;
    flipPendingRef.current = false;
    const previous = previousRectsRef.current;
    previousRectsRef.current = new Map();
    if (
      typeof window === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    for (const [id, el] of cardRefs.current) {
      if (!el?.isConnected) continue;
      const oldRect = previous.get(id);
      if (!oldRect) {
        el.animate(
          [
            { opacity: 0, transform: "translateY(8px) scale(0.98)" },
            { opacity: 1, transform: "translateY(0) scale(1)" },
          ],
          { duration: 200, easing: "ease-out" },
        );
        continue;
      }
      const newRect = el.getBoundingClientRect();
      const dx = oldRect.left - newRect.left;
      const dy = oldRect.top - newRect.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
      el.animate(
        [
          { transform: `translate(${dx}px, ${dy}px)` },
          { transform: "translate(0, 0)" },
        ],
        { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    }
  }, [filtered]);

  const sections =
    group === "all"
      ? [
          { key: "mobil", label: "Mobil", icon: Car, items: filtered.filter((u) => getVehicleGroup(getCategoryName(u.category_id)) === "mobil") },
          { key: "motor", label: "Motor", icon: Bike, items: filtered.filter((u) => getVehicleGroup(getCategoryName(u.category_id)) === "motor") },
        ]
      : [
          {
            key: group,
            label: group === "motor" ? "Motor" : "Mobil",
            icon: group === "motor" ? Bike : Car,
            items: filtered,
          },
        ];

  const activeFilters =
    group !== "all" ||
    catId !== "all" ||
    transmission !== "all" ||
    seats !== "all" ||
    serviceType !== "all" ||
    maxPrice < DEFAULT_MAX_PRICE ||
    query.trim() !== "";

  return (
    <div>
      <div className="flex flex-wrap justify-center gap-2.5 mb-4">
        {GROUP_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = group === tab.value;
          return (
            <button
              key={tab.value}
              onClick={() => changeGroup(tab.value)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition cursor-pointer ${
                active
                  ? "bg-brand text-brand-fg shadow-md"
                  : "bg-surface text-ink-secondary hover:bg-brand-soft border border-line"
              }`}
            >
              {Icon && <Icon className="w-4 h-4" />}
              {tab.label}
              <span className={active ? "text-brand-fg/80" : "text-ink-muted"}>({groupCounts[tab.value]})</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-center gap-2.5 mb-7">
        <button
          onClick={() => changeCategory("all")}
          className={`px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${catId === "all" ? "bg-brand text-brand-fg shadow-md" : "bg-surface text-ink-secondary hover:bg-brand-soft border border-line"}`}
        >
          Semua kategori
        </button>
        {visibleCategories.map((c) => (
          <button
            key={c.category_id}
            onClick={() => changeCategory(String(c.category_id))}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${catId === String(c.category_id) ? "bg-brand text-brand-fg shadow-md" : "bg-surface text-ink-secondary hover:bg-brand-soft border border-line"}`}
          >
            {c.category_name}
          </button>
        ))}
      </div>

      <div className="bg-surface rounded-2xl p-4 border border-line mb-8 card-shadow space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-4 relative">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => {
                captureCardPositions();
                setQuery(e.target.value);
              }}
              placeholder="Cari nama kendaraan, kategori, atau layanan..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-elevated border border-line text-ink placeholder:text-ink-subtle text-sm focus:outline-none focus:ring-2 focus:ring-brand/40"
            />
          </div>
          <select
            value={transmission}
            onChange={(e) => {
              captureCardPositions();
              setTransmission(e.target.value);
            }}
            aria-label="Filter transmisi"
            className={`lg:col-span-2 ${SELECT_CLASS}`}
          >
            <option value="all">Semua transmisi</option>
            {transmissions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select
            value={seats}
            onChange={(e) => {
              captureCardPositions();
              setSeats(e.target.value);
            }}
            aria-label="Filter kapasitas kursi"
            className={`lg:col-span-2 ${SELECT_CLASS}`}
          >
            {SEAT_FILTERS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <select
            value={serviceType}
            onChange={(e) => {
              captureCardPositions();
              setServiceType(e.target.value);
            }}
            aria-label="Filter jenis layanan"
            className={`lg:col-span-2 ${SELECT_CLASS}`}
          >
            <option value="all">Semua layanan</option>
            {serviceTypes.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <div className="lg:col-span-2 flex items-center justify-end gap-3">
            <button
              onClick={resetFilters}
              disabled={!activeFilters}
              className="text-xs font-semibold text-ink-muted hover:text-brand-text disabled:opacity-40 cursor-pointer disabled:cursor-default"
            >
              Reset
            </button>
          </div>
        </div>

        {hasPrices && (
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="text-xs font-medium text-ink-muted">
                Maks. Harga Harian
              </span>
              <span className="text-xs font-bold text-brand-text">
                {maxPrice < DEFAULT_MAX_PRICE ? formatRupiah(maxPrice) : "Semua harga"}
              </span>
            </div>
            <input
              type="range"
              min={MIN_PRICE}
              max={DEFAULT_MAX_PRICE}
              step={PRICE_STEP}
              value={maxPrice}
              onChange={(e) => {
                captureCardPositions();
                setMaxPrice(Number(e.target.value));
              }}
              aria-label="Batas harga maksimal"
              className="w-full accent-[#F2BA05]"
            />
          </div>
        )}
      </div>

      <div className="text-sm text-ink-muted mb-6">
        Menampilkan <strong className="text-ink">{filtered.length}</strong> unit
        kendaraan
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-12">
          {sections
            .filter((section) => section.items.length > 0)
            .map((section) => {
              const Icon = section.icon;
              return (
                <section key={section.key} aria-label={section.label}>
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink mb-5">
                    <Icon className="w-5 h-5 text-brand-text" />
                    {section.label}
                    <span className="text-xs font-semibold text-ink-muted">
                      ({section.items.length} unit)
                    </span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    {section.items.map((u, index) => (
                      <VehicleCard
                        key={u.unit_id}
                        unit={u}
                        categoryName={getCategoryName(u.category_id)}
                        priority={index < 3}
                        cardRef={setCardRef(u.unit_id)}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
        </div>
      ) : (
        <div className="text-center py-16 bg-surface rounded-3xl border border-dashed border-line">
          <SearchX className="w-10 h-10 text-ink-subtle mx-auto mb-3" />
          <h2 className="font-bold text-ink mb-1">Unit tidak ditemukan</h2>
          <p className="text-sm text-ink-muted mb-4">
            Coba ubah filter kategori, transmisi, kapasitas, layanan, atau batas harga.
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

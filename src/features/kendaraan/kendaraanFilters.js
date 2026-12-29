export const DEFAULT_MAX_PRICE = 2500000;
export const MIN_PRICE = 50000;
export const PRICE_STEP = 50000;

export const SEAT_FILTERS = [
  { value: "all", label: "Semua kapasitas" },
  { value: "2", label: "2 kursi" },
  { value: "3-5", label: "3–5 kursi" },
  { value: "6-7", label: "6–7 kursi" },
  { value: "8+", label: "8+ kursi" },
];

export function getVehicleGroup(categoryName) {
  return /motor/i.test(String(categoryName || "")) ? "motor" : "mobil";
}

export function matchesSeatFilter(seats, filter) {
  const n = Number(seats) || 0;
  if (!filter || filter === "all") return true;
  if (filter === "2") return n === 2;
  if (filter === "3-5") return n >= 3 && n <= 5;
  if (filter === "6-7") return n >= 6 && n <= 7;
  if (filter === "8+") return n >= 8;
  return true;
}

export function collectServiceTypes(units) {
  const set = new Set();
  for (const unit of units || []) {
    for (const part of String(unit?.service_type || "").split("/")) {
      const value = part.trim();
      if (value) set.add(value);
    }
  }
  return [...set];
}

export function matchesServiceType(serviceType, filter) {
  if (!filter || filter === "all") return true;
  return String(serviceType || "").toLowerCase().includes(filter.toLowerCase());
}

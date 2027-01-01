const key = (plate) => String(plate || "").replace(/\s+/g, "").toUpperCase();
const overlap = (a, b) => a.start < b.end && b.start < a.end;

export function toSlot(booking, now) {
  const end = `${booking.end_date} ${booking.end_time || "23:59"}`;
  return {
    start: `${booking.start_date} ${booking.start_time || "00:00"}`,
    end: booking.picked_up_at && end < now ? now : end,
    plate: booking.plate_number,
  };
}

function linkedTo(target, others) {
  let { start, end } = target;
  let rest = others;
  const linked = [];
  for (;;) {
    const next = rest.filter((o) => overlap(o, { start, end }));
    if (!next.length) return linked;
    rest = rest.filter((o) => !next.includes(o));
    for (const o of next) {
      linked.push(o);
      if (o.start < start) start = o.start;
      if (o.end > end) end = o.end;
    }
  }
}

// Apakah semua sewa yang saling terkait masih bisa dibagi ke mobil yang ada, dengan plat terpilih tetap.
export function fitsFleet(target, others, plates) {
  const cars = Array.from({ length: Math.max(1, plates.length) }, (_, i) => ({ plate: key(plates[i]), taken: [] }));
  const carOf = (item) => cars.find((car) => car.plate && car.plate === key(item.plate));
  const free = (car, item) => !car.taken.some((t) => overlap(t, item));
  const open = [];
  for (const item of linkedTo(target, others)) {
    const car = carOf(item);
    if (car) car.taken.push(item);
    else open.push(item);
  }
  const chosen = carOf(target);
  if (!chosen) open.push(target);
  else if (free(chosen, target)) chosen.taken.push(target);
  else return false;
  open.sort((a, b) => a.start.localeCompare(b.start));

  const place = (i) => {
    if (i === open.length) return true;
    let triedEmpty = false;
    for (const car of cars) {
      if (!car.taken.length) {
        if (triedEmpty) continue;
        triedEmpty = true;
      }
      if (!free(car, open[i])) continue;
      car.taken.push(open[i]);
      if (place(i + 1)) return true;
      car.taken.pop();
    }
    return false;
  };
  return place(0);
}

export const plateKey = (plate) => String(plate || "").replace(/\s+/g, "").toUpperCase();

const ACTIVE = ["Pending", "Confirmed", "Completed"];

function span(b, now) {
  const start = `${b.start_date} ${b.start_time || "08:00"}`;
  const due = `${b.end_date} ${b.end_time || "08:00"}`;
  const running = b.booking_status === "Confirmed" && Boolean(b.picked_up_at);
  const late = running && due < now;
  const back = b.booking_status === "Completed" && b.returned_at?.slice(0, 16);
  return { b, start, due, running, late, end: late ? now : back && back < due ? back : due };
}

function stateOf(s, day) {
  if (s.late && day >= s.b.end_date) return "late";
  if (s.running) return "running";
  if (s.b.booking_status === "Completed") return "done";
  return s.b.booking_status === "Pending" ? "pending" : "booked";
}

const covers = (s, day) => s.start.slice(0, 10) <= day && s.end > `${day} 00:00`;
const overlap = (a, b) => a.start < b.end && b.start < a.end;

export function monthDays(month) {
  const [y, m] = month.split("-").map(Number);
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
}

export function buildBoard({ vehicles, bookings, month, now }) {
  const days = monthDays(month);
  const today = now.slice(0, 10);
  const spans = bookings.filter((b) => ACTIVE.includes(b.booking_status)).map((b) => span(b, now));
  const known = new Set(vehicles.map((v) => plateKey(v.plate)));

  const rows = vehicles.map((v) => {
    const own = spans.filter((s) => plateKey(s.b.plate_number) === plateKey(v.plate));
    const cells = days.map((day) => {
      const items = own.filter((s) => covers(s, day));
      const conflict = items.some((a) => items.some((b) => a !== b && overlap(a, b)));
      const last = items.at(-1);
      return {
        day,
        ids: items.map((s) => s.b.booking_id),
        state: conflict ? "conflict" : last ? stateOf(last, day) : "free",
      };
    });
    return { ...v, cells };
  });

  const open = spans.filter((s) => s.b.booking_status !== "Completed");
  const busy = new Set(spans.filter((s) => covers(s, today) && !(s.b.booking_status === "Completed" && s.end <= now)).map((s) => plateKey(s.b.plate_number)));

  return {
    days,
    rows,
    unassigned: open
      .filter((s) => !known.has(plateKey(s.b.plate_number)) && s.start.slice(0, 7) <= month && s.end.slice(0, 7) >= month)
      .map((s) => s.b),
    today: {
      departing: open.filter((s) => !s.running && s.b.booking_status === "Confirmed" && s.b.start_date === today).map((s) => s.b),
      returning: open.filter((s) => s.running && !s.late && s.b.end_date === today).map((s) => s.b),
      late: open.filter((s) => s.late).map((s) => s.b),
      free: vehicles.filter((v) => !v.off && !busy.has(plateKey(v.plate))),
    },
  };
}

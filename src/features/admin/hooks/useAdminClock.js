import { useEffect, useState } from "react";
import { api } from "@/lib/utils/api";
import { getDueTime } from "@/lib/utils/format";

// Jam dashboard: maju tepat saat sewa jatuh tempo, dan memuat ulang data tiap 30 detik.
export default function useAdminClock({ bookings, tab, reload, router }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const current = Date.now();
    const wait = bookings.reduce((min, b) => {
      const left = b.booking_status === "Confirmed" ? getDueTime(b) - current : 0;
      return left > 0 ? Math.min(min, left) : min;
    }, 30000);
    const timer = setTimeout(() => setNow(new Date()), wait);
    return () => clearTimeout(timer);
  }, [bookings, now]);

  useEffect(() => {
    const refresh = () => {
      setNow(new Date());
      if (document.hidden) return;
      api("/api/auth/me")
        .then(() => tab !== "content" && reload())
        .catch((err) => err.status === 401 && router.replace("/admin/login"));
    };
    const timer = setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [tab, reload, router]);

  return now;
}

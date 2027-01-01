"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/utils/api";
import {
  AUTO_REFRESH_INTERVAL_MS,
  canRefreshNow,
  nextClockDelay,
  shouldAutoRefresh,
} from "../autoRefresh";

// Jam dashboard: maju tepat saat sewa jatuh tempo, dan memuat ulang data tiap
// 30 detik hanya saat berada di dashboard, transaksi, atau tagihan.
export default function useAdminClock({ bookings, tab, reload, router }) {
  const [now, setNow] = useState(() => new Date());
  const [refreshToken, setRefreshToken] = useState(0);
  const tabRef = useRef(tab);
  tabRef.current = tab;

  useEffect(() => {
    const wait = nextClockDelay(bookings, Date.now());
    const timer = setTimeout(() => setNow(new Date()), wait);
    return () => clearTimeout(timer);
  }, [bookings, now]);

  useEffect(() => {
    const refresh = () => {
      setNow(new Date());
      if (!canRefreshNow({ tab: tabRef.current, hidden: document.hidden })) return;
      api("/api/auth/me")
        .then(() => {
          if (!shouldAutoRefresh(tabRef.current)) return;
          setRefreshToken((n) => n + 1);
          reload();
        })
        .catch((err) => err.status === 401 && router.replace("/admin/login"));
    };
    const timer = setInterval(refresh, AUTO_REFRESH_INTERVAL_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [tab, reload, router]);

  return { now, refreshToken };
}

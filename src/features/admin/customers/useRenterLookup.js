"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/utils/api";

// Status, data diri, dan riwayat penyewa, dicari saat admin mengetik.
export default function useRenterLookup(nik, phone, exclude = "") {
  const full = /^\d{16}$/.test(nik || "") ? nik : "";
  const number = String(phone || "").replace(/\D/g, "").length >= 10 ? phone : "";
  const [state, setState] = useState({ result: null, error: "", nik: "" });

  useEffect(() => {
    if (!full && !number) return setState({ result: null, error: "", nik: "" });
    let current = true;
    const timer = setTimeout(() => {
      api(`/api/admin/customers?${new URLSearchParams({ nik: full, phone: number, exclude })}`)
        .then((result) => current && setState({ result, error: "", nik: full }))
        .catch((e) => current && setState({ result: null, error: e.message, nik: "" }));
    }, 300);
    return () => { current = false; clearTimeout(timer); };
  }, [full, number, exclude]);

  // Hasil milik NIK lama tidak boleh dipakai selagi yang baru masih dicari.
  return { ...state, full, ready: state.nik === full };
}

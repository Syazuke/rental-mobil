"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/utils/api";
import { BUTTON } from "../components/ui";

export default function SheetButton() {
  const [url, setUrl] = useState("");
  const [problem, setProblem] = useState("Sedang memuat link, coba lagi sebentar.");

  useEffect(() => {
    api("/api/admin/sheet-link")
      .then((d) => {
        const link = d.url.trim();
        if (link.startsWith("https://docs.google.com/")) setUrl(link);
        else setProblem(link ? "Link sheet salah. Harus diawali https://docs.google.com/" : "SHEET_ADMIN_URL atau SHEET_OWNER_URL belum terbaca di server.");
      })
      .catch((e) => setProblem(`Gagal mengambil link: ${e.message}`));
  }, []);

  if (!url) {
    return (
      <button type="button" onClick={() => window.alert(problem)} className={BUTTON}>
        Buka Spreadsheet
      </button>
    );
  }

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={`${BUTTON} inline-flex items-center justify-center`}>
      Buka Spreadsheet
    </a>
  );
}
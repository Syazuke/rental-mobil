"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/utils/api";
import { BUTTON } from "../components/ui";

export default function SheetButton() {
  const [url, setUrl] = useState("");

  useEffect(() => {
    api("/api/admin/sheet-link").then((d) => setUrl(d.url)).catch(() => setUrl(""));
  }, []);

  if (!url.startsWith("https://docs.google.com/")) return null;

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={`${BUTTON} inline-flex items-center justify-center`}>
      Buka Spreadsheet
    </a>
  );
}
"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/utils/api";
import { STATUS_LABEL } from "@/lib/domain/customers";

export const TONE = {
  blacklist: "bg-red-600 text-white",
  bermasalah: "bg-danger-soft text-danger-text border border-danger-border",
  lama: "bg-accent-soft text-accent-text border border-accent/30",
  baru: "border border-line text-ink-muted",
};
export const Badge = ({ status }) => <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${TONE[status]}`}>{STATUS_LABEL[status]}</span>;

// Cek NIK langsung saat diketik, sebelum unit diserahkan.
export default function CustomerStatus({ nik, phone }) {
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const full = /^\d{16}$/.test(nik || "") ? nik : "";

  useEffect(() => {
    if (!full && !phone) return setResult(null);
    let current = true;
    api(`/api/admin/customers?${new URLSearchParams({ nik: full, phone: phone || "" })}`)
      .then((r) => { if (current) { setResult(r); setError(""); } })
      .catch((e) => current && setError(e.message));
    return () => { current = false; };
  }, [full, phone]);

  if (error) return <p className="text-danger-text">Status pelanggan gagal dicek: {error}</p>;
  if (!result) return null;
  const { match, samePhone } = result;
  const flags = (p) => p.flags.filter((f) => !f.resolved_at);

  return (
    <div className="p-3 rounded-xl border border-line space-y-1.5">
      <div className="flex flex-wrap items-center gap-2 font-semibold text-ink">
        Status NIK: {full ? <Badge status={match?.status || "baru"} /> : "isi 16 digit untuk mengecek"}
      </div>
      {match && flags(match).map((f) => <div key={f.id} className="text-danger-text">{f.level === "blacklist" ? "Blacklist" : "Catatan"}: {f.reason}</div>)}
      {match?.issues.map((i) => <div key={i} className="text-danger-text">{i}</div>)}
      {samePhone.filter((p) => ["blacklist", "bermasalah"].includes(p.status)).map((p) => (
        <div key={`${p.nik}${p.name}`} className="text-danger-text font-semibold">
          Nomor HP ini juga dipakai {p.name} ({STATUS_LABEL[p.status]}). Cocokkan KTP sebelum memutuskan.
        </div>
      ))}
    </div>
  );
}

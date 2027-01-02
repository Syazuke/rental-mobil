"use client";

import { STATUS_LABEL } from "@/lib/domain/customers";

export const TONE = {
  blacklist: "bg-red-600 text-white",
  bermasalah: "bg-danger-soft text-danger-text border border-danger-border",
  lama: "bg-accent-soft text-accent-text border border-accent/30",
  baru: "border border-line text-ink-muted",
};
export const Badge = ({ status }) => <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${TONE[status]}`}>{STATUS_LABEL[status]}</span>;

// Status penyewa dari hasil pencarian yang sedang berjalan (useRenterLookup).
export default function CustomerStatus({ lookup, name }) {
  const { result, error, full, ready } = lookup;
  if (error) return <p className="text-danger-text">Status pelanggan gagal dicek: {error}</p>;
  if (full && !ready) return <p className="text-ink-muted">Mengecek NIK...</p>;
  if (!result) return null;
  const { match, samePhone, profile } = result;
  const otherName = profile?.customer_name && name && profile.customer_name.toLowerCase() !== name.trim().toLowerCase();
  const flags = (p) => p.flags.filter((f) => !f.resolved_at);

  return (
    <div className="p-3 rounded-xl border border-line space-y-1.5">
      <div className="flex flex-wrap items-center gap-2 font-semibold text-ink">
        Status NIK: {full ? <Badge status={match?.status || "baru"} /> : "isi 16 digit untuk mengecek"}
      </div>
      {otherName && <div className="text-danger-text font-semibold">NIK ini tercatat atas nama {profile.customer_name}. Cocokkan KTP.</div>}
      {match && flags(match).map((f) => <div key={f.id} className="text-danger-text">{f.level === "blacklist" ? "Blacklist" : "Catatan"}: {f.reason}</div>)}
      {match?.issues.map((i) => <div key={i} className="text-danger-text">Pernah {i.slice(i.indexOf(": ") + 2)}</div>)}
      {samePhone.filter((p) => ["blacklist", "bermasalah"].includes(p.status)).map((p) => (
        <div key={`${p.nik}${p.name}`} className="text-danger-text font-semibold">
          Nomor HP ini juga dipakai {p.name} ({STATUS_LABEL[p.status]}). Cocokkan KTP sebelum memutuskan.
        </div>
      ))}
    </div>
  );
}

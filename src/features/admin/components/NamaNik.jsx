import { maskNik } from "@/lib/domain/privacy";

export default function NamaNik({
  nama,
  nik,
  phone,
  className = "",
}) {
  const maskedNik = maskNik(nik);
  const detail = maskedNik ? `NIK ${maskedNik}` : String(phone ?? "").trim() || "-";

  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-1 min-w-0 ${className}`}>
      <span className="text-sm font-semibold text-ink break-words">{nama || "-"}</span>
      <span className="text-xs text-ink-muted break-words">· {detail}</span>
    </span>
  );
}

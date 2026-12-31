// Hasil cek disimpan di kolom damage_note: "Aman" atau "Rusak: bagian. keterangan".
export const PARTS = ["Bodi", "Kaca", "Ban dan velg", "Lampu", "Interior", "AC", "Mesin", "Kelengkapan", "BBM kurang"];

export function checkNote({ damaged, parts = [], detail = "" }) {
  if (!damaged) return "Aman";
  const picked = PARTS.filter((p) => Array.isArray(parts) && parts.includes(p)).join(", ");
  return ["Rusak:", picked && `${picked}.`, detail.trim()].filter(Boolean).join(" ");
}

export function readCheck(note = "") {
  if (note === "Aman") return { status: "aman", parts: [], detail: "" };
  if (!note.startsWith("Rusak:")) return { status: "belum", parts: [], detail: note };
  let detail = note.slice(6).trim();
  const end = detail.indexOf(".");
  const list = end < 0 ? [] : detail.slice(0, end).split(", ");
  const parts = list.every((p) => PARTS.includes(p)) ? list : [];
  if (parts.length) detail = detail.slice(end + 1).trim();
  return { status: "rusak", parts, detail };
}

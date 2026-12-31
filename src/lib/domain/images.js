export function isLocalImagePath(value) {
  const path = String(value ?? "").trim();
  return (
    path.length > 0 &&
    path.length <= 255 &&
    /^\/(?!\/)[^\s"'<>]+$/.test(path)
  );
}

// Cek isi file (magic bytes), karena tipe yang dikirim browser bisa dipalsukan.
export function matchesImageType(bytes, type) {
  const head = Buffer.from(bytes.subarray(0, 32)).toString("latin1");
  if (type === "image/jpeg") return head.startsWith("\xFF\xD8\xFF");
  if (type === "image/png") return head.startsWith("\x89PNG\r\n\x1A\n");
  if (type === "image/gif") return head.startsWith("GIF87a") || head.startsWith("GIF89a");
  if (type === "image/webp") return head.startsWith("RIFF") && head.slice(8, 12) === "WEBP";
  if (type === "image/avif") return head.slice(4, 8) === "ftyp" && /avif|avis/.test(head.slice(8));
  return false;
}

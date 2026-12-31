import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { handle, HttpError, requireAdmin } from "@/lib/server/http";

export const runtime = "nodejs";

const FOLDERS = new Set(["areas", "testimonials"]);
const ALLOWED_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/gif": ".gif",
};
const MAX_BYTES = 5 * 1024 * 1024;

export const POST = handle(async (request) => {
  await requireAdmin();
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.includes("multipart/form-data")) {
    throw new HttpError(415, "Format unggahan tidak didukung.");
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    throw new HttpError(400, "Data unggahan tidak valid.");
  }

  const file = form.get("file");
  if (!file || typeof file === "string") {
    throw new HttpError(400, "Pilih foto yang akan diunggah.");
  }
  const extension = ALLOWED_TYPES[file.type];
  if (!extension) {
    throw new HttpError(
      400,
      "Format foto harus JPG, PNG, WebP, AVIF, atau GIF.",
    );
  }
  if (file.size <= 0 || file.size > MAX_BYTES) {
    throw new HttpError(400, "Ukuran foto maksimal 5 MB.");
  }

  const folder = FOLDERS.has(String(form.get("folder") || ""))
    ? String(form.get("folder"))
    : "areas";
  const filename = `${Date.now()}-${randomBytes(6).toString("hex")}${extension}`;
  const directory = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(directory, { recursive: true });
  await writeFile(
    path.join(directory, filename),
    Buffer.from(await file.arrayBuffer()),
  );
  return { url: `/uploads/${folder}/${filename}` };
});

export function isLocalImagePath(value) {
  const path = String(value ?? "").trim();
  return (
    path.length > 0 &&
    path.length <= 255 &&
    /^\/(?!\/)[^\s"'<>]+$/.test(path)
  );
}

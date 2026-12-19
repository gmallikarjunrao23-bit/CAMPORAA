export const base =
  (
    window.CAMPORA_API_BASE || "https://campore-production.up.railway.app"
  ).replace(/\/$/, "") + "/api";
export const fileTypes = [
  "pdf",
  "doc",
  "docx",
  "ppt",
  "pptx",
  "txt",
  "jpg",
  "png",
];
export const maxSize = 5 * 1024 * 1024;

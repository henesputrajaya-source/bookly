// Tanggal dari backend (kolom DATE) dibaca sebagai waktu setempat
// agar tidak bergeser satu hari.
export const toDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatDate = (value, options) => {
  const date = toDate(value);
  if (!date) return "-";

  return date.toLocaleDateString(
    "id-ID",
    options ?? { day: "2-digit", month: "short", year: "numeric" }
  );
};

export const startOfDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

// Selisih hari kalender dari hari ini ke tanggal tujuan (negatif = lewat).
export const daysFromToday = (value) => {
  const date = toDate(value);
  if (!date) return null;

  const diff = startOfDay(date) - startOfDay(new Date());
  return Math.round(diff / 86400000);
};

// "2026-12-14" untuk hari ini menurut waktu setempat.
export const todayISO = () => {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
};

export const formatTime = (value) => (value ? String(value).slice(0, 5) : "");

export const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

export const LOAN_STATUS_LABELS = {
  pending: "Menunggu Persetujuan",
  approved: "Disetujui",
  rejected: "Ditolak",
  borrowed: "Dipinjam",
  returned: "Dikembalikan",
};

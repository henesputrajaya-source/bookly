const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const API_ORIGIN = new URL(API_BASE, window.location.origin).origin;

// Mengubah nilai profile_photo dari database menjadi alamat gambar.
// - Alamat lengkap (https://...) dipakai apa adanya (foto di Vercel Blob).
// - Path lama (/uploads/...) digabung dengan alamat server.
export const getPhotoUrl = (photo) => {
  if (!photo) return "";

  if (/^https?:\/\//i.test(photo)) return photo;

  return `${API_ORIGIN}${photo}`;
};

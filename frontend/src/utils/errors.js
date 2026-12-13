// Mengubah galat axios menjadi pesan yang bisa dibaca pengguna.
// Backend mengirim { message, errors: [{ field, message }] } untuk
// validasi gagal; kedua bagian itu ditampilkan.
export const getErrorMessage = (error, fallback = "Terjadi kesalahan.") => {
  const data = error?.response?.data;

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    const details = data.errors
      .map((item) => item.message)
      .filter(Boolean)
      .join(" ");

    if (details) return details;
  }

  if (data?.message) return data.message;

  if (error?.code === "ERR_NETWORK") {
    return "Tidak dapat terhubung ke server. Periksa koneksi atau server backend.";
  }

  return error?.message || fallback;
};

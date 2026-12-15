
export const errorHandler = (err, req, res, next) => {
  console.error("Application Error:", err);

  if (res.headersSent) {
    return next(err);
  }

  let statusCode =
    Number.isInteger(err.statusCode) &&
    err.statusCode >= 400 &&
    err.statusCode <= 599
      ? err.statusCode
      : 500;

  let message =
    statusCode === 500
      ? "Terjadi kesalahan pada server."
      : err.message || "Terjadi kesalahan.";

  // ==========================================
  // MULTER ERRORS
  // ==========================================
  if (err.name === "MulterError") {
    statusCode = 400;

    if (err.code === "LIMIT_FILE_SIZE") {
      message = "Ukuran foto maksimal 2 MB.";
    } else if (err.code === "LIMIT_FILE_COUNT") {
      message = "Hanya satu foto yang boleh diunggah.";
    } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
      message = "Field upload foto tidak sesuai.";
    } else {
      message = "Terjadi kesalahan saat mengunggah foto.";
    }
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

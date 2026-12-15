import multer from "multer";

// Format gambar yang diizinkan
const allowedMimeTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

// File disimpan sementara di memori, lalu dikirim ke Vercel Blob
const storage = multer.memoryStorage();

// Validasi file
const fileFilter = (req, file, cb) => {
  if (!allowedMimeTypes[file.mimetype]) {
    const error = new Error(
      "Format foto harus JPG, PNG, atau WebP."
    );

    error.statusCode = 400;

    return cb(error);
  }

  cb(null, true);
};

// Middleware upload
const uploadProfilePhoto = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
  },
}).single("profile_photo");

export default uploadProfilePhoto;


import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";

// Folder penyimpanan foto profil
const uploadDirectory = path.join(
  process.cwd(),
  "uploads",
  "profiles"
);

// Pastikan folder tersedia
fs.mkdirSync(uploadDirectory, { recursive: true });

// Format gambar yang diizinkan
const allowedMimeTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

// Konfigurasi penyimpanan
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (req, file, cb) => {
    const extension = allowedMimeTypes[file.mimetype];

    cb(
      null,
      `${randomUUID()}${extension}`
    );
  },
});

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

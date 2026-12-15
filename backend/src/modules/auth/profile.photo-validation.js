
import { fileTypeFromFile } from "file-type";
import fs from "fs/promises";

const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const removeUploadedFile = async (filePath) => {
  if (!filePath) return;

  await fs.unlink(filePath).catch(() => {});
};

export const validateProfilePhoto = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Silakan pilih foto profil terlebih dahulu.",
    });
  }

  try {
    const detectedType = await fileTypeFromFile(req.file.path);

    if (!detectedType || !allowedMimeTypes.has(detectedType.mime)) {
      await removeUploadedFile(req.file.path);

      return res.status(400).json({
        success: false,
        message:
          "File harus berupa gambar JPG, PNG, atau WebP yang valid.",
      });
    }

    req.file.detectedMime = detectedType.mime;

    next();
  } catch (error) {
    await removeUploadedFile(req.file.path);
    next(error);
  }
};

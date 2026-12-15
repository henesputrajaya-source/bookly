import { fileTypeFromBuffer } from "file-type";

const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const validateProfilePhoto = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Silakan pilih foto profil terlebih dahulu.",
    });
  }

  try {
    const detectedType = await fileTypeFromBuffer(req.file.buffer);

    if (!detectedType || !allowedMimeTypes.has(detectedType.mime)) {
      return res.status(400).json({
        success: false,
        message:
          "File harus berupa gambar JPG, PNG, atau WebP yang valid.",
      });
    }

    req.file.detectedMime = detectedType.mime;

    next();
  } catch (error) {
    next(error);
  }
};

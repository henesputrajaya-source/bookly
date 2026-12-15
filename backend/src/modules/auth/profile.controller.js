
import {
  getProfile,
  updateProfile,
  updateProfilePhoto,
} from "./profile.service.js";

import { createActivityLog } from "../activity-logs/activity-log.service.js";

import fs from "fs/promises";
import path from "path";

const uploadDirectory = path.resolve(
  process.cwd(),
  "uploads",
  "profiles"
);

// Helper pencatatan aktivitas
const logProfileActivity = async (userId, action, description) => {
  try {
    await createActivityLog({
      userId,
      action,
      description,
    });
  } catch (error) {
    console.error("Gagal mencatat aktivitas profil:", error.message);
  }
};

// Menghapus file foto dengan aman
const removePhotoFile = async (filePath) => {
  if (!filePath) return;

  await fs.unlink(filePath).catch((error) => {
    if (error.code !== "ENOENT") {
      console.error("Gagal menghapus foto:", error.message);
    }
  });
};

// ==========================================
// GET PROFILE
// ==========================================
export const getMyProfile = async (req, res, next) => {
  try {
    const profile = await getProfile(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Profil berhasil diambil.",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// UPDATE PROFILE
// ==========================================
export const updateMyProfile = async (req, res, next) => {
  try {
    const profile = await updateProfile(
      req.user.id,
      req.user.role,
      req.body
    );

    await logProfileActivity(
      req.user.id,
      "UPDATE_PROFILE",
      `${req.user.full_name} memperbarui informasi profil.`
    );

    return res.status(200).json({
      success: true,
      message: "Profil berhasil diperbarui.",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// UPDATE FOTO PROFIL
// ==========================================
export const updateMyProfilePhoto = async (req, res, next) => {
  const newPhotoPath = req.file?.path;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Silakan pilih foto profil terlebih dahulu.",
      });
    }

    // Ambil foto profil sebelumnya
    const oldProfile = await getProfile(req.user.id);

    // Simpan lokasi foto baru ke database
    const photoPath = `/uploads/profiles/${req.file.filename}`;

    const profile = await updateProfilePhoto(
      req.user.id,
      photoPath
    );

    // Hapus foto lama setelah database berhasil diperbarui
    const oldPhotoPath = oldProfile.profile_photo;

    if (
      oldPhotoPath &&
      oldPhotoPath.startsWith("/uploads/profiles/")
    ) {
      const oldFileName = path.basename(oldPhotoPath);
      const oldFilePath = path.resolve(
        uploadDirectory,
        oldFileName
      );

      // Pastikan file berada di folder foto profil
      if (path.dirname(oldFilePath) === uploadDirectory) {
        await removePhotoFile(oldFilePath);
      }
    }

    await logProfileActivity(
      req.user.id,
      "UPDATE_PROFILE_PHOTO",
      `${req.user.full_name} memperbarui foto profil.`
    );

    return res.status(200).json({
      success: true,
      message: "Foto profil berhasil diperbarui.",
      data: profile,
    });
  } catch (error) {
    // Jika proses gagal, hapus foto baru yang sudah diunggah
    await removePhotoFile(newPhotoPath);

    next(error);
  }
};

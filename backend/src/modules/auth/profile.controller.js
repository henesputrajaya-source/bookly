
import {
  getProfile,
  updateProfile,
  updateProfilePhoto,
} from "./profile.service.js";

import { createActivityLog } from "../activity-logs/activity-log.service.js";

import { put, del } from "@vercel/blob";
import { randomUUID } from "crypto";

const extensionByMime = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

// Foto yang tersimpan di Vercel Blob punya alamat seperti ini
const isBlobUrl = (value) =>
  typeof value === "string" &&
  /^https:\/\/[^/]+\.blob\.vercel-storage\.com\//.test(value);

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

// Menghapus foto dari Vercel Blob dengan aman
const removePhoto = async (url) => {
  if (!isBlobUrl(url)) return;

  try {
    await del(url);
  } catch (error) {
    console.error("Gagal menghapus foto:", error.message);
  }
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
  let newPhotoUrl;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Silakan pilih foto profil terlebih dahulu.",
      });
    }

    // Ambil foto profil sebelumnya
    const oldProfile = await getProfile(req.user.id);

    // Unggah foto baru ke Vercel Blob
    const extension = extensionByMime[req.file.detectedMime];

    const blob = await put(
      `profiles/${randomUUID()}${extension}`,
      req.file.buffer,
      {
        access: "public",
        contentType: req.file.detectedMime,
      }
    );

    newPhotoUrl = blob.url;

    // Simpan alamat foto baru ke database
    const profile = await updateProfilePhoto(
      req.user.id,
      newPhotoUrl
    );

    // Hapus foto lama setelah database berhasil diperbarui
    await removePhoto(oldProfile.profile_photo);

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
    await removePhoto(newPhotoUrl);

    next(error);
  }
};

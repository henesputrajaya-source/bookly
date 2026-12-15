
import {
  createAnnouncement,
  getAllAnnouncements,
  getPublishedAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
} from "./announcement.service.js";

import { createActivityLog } from "../activity-logs/activity-log.service.js";

// Helper pencatatan aktivitas
const logAnnouncementActivity = async (
  userId,
  action,
  description
) => {
  try {
    await createActivityLog({
      userId,
      action,
      description,
    });
  } catch (error) {
    console.error(
      "Gagal mencatat aktivitas pengumuman:",
      error.message
    );
  }
};

// Membuat pengumuman
export const storeAnnouncement = async (req, res, next) => {
  try {
    const announcement = await createAnnouncement(
      req.body,
      req.user.id
    );

    await logAnnouncementActivity(
      req.user.id,
      "CREATE_ANNOUNCEMENT",
      `Admin membuat pengumuman "${announcement.title}".`
    );

    res.status(201).json({
      success: true,
      message: "Pengumuman berhasil dibuat",
      data: announcement,
    });
  } catch (error) {
    next(error);
  }
};

// Menampilkan seluruh pengumuman (Admin)
export const indexAnnouncements = async (req, res, next) => {
  try {
    const announcements = await getAllAnnouncements();

    res.status(200).json({
      success: true,
      data: announcements,
    });
  } catch (error) {
    next(error);
  }
};

// Menampilkan pengumuman yang sudah diterbitkan (Publik)
export const publishedAnnouncements = async (req, res, next) => {
  try {
    const announcements = await getPublishedAnnouncements();

    res.status(200).json({
      success: true,
      data: announcements,
    });
  } catch (error) {
    next(error);
  }
};

// Menampilkan detail pengumuman
export const showAnnouncement = async (req, res, next) => {
  try {
    const isAdmin = req.user?.role === "admin";

    const announcement = await getAnnouncementById(
      Number(req.params.id),
      isAdmin
    );

    res.status(200).json({
      success: true,
      data: announcement,
    });
  } catch (error) {
    next(error);
  }
};

// Memperbarui pengumuman
export const updateAnnouncementData = async (req, res, next) => {
  try {
    const announcement = await updateAnnouncement(
      Number(req.params.id),
      req.body
    );

    await logAnnouncementActivity(
      req.user.id,
      "UPDATE_ANNOUNCEMENT",
      `Admin memperbarui pengumuman "${announcement.title}".`
    );

    res.status(200).json({
      success: true,
      message: "Pengumuman berhasil diperbarui",
      data: announcement,
    });
  } catch (error) {
    next(error);
  }
};

// Menghapus pengumuman
export const destroyAnnouncement = async (req, res, next) => {
  try {
    const announcement = await deleteAnnouncement(
      Number(req.params.id)
    );

    await logAnnouncementActivity(
      req.user.id,
      "DELETE_ANNOUNCEMENT",
      `Admin menghapus pengumuman "${announcement.title}".`
    );

    res.status(200).json({
      success: true,
      message: "Pengumuman berhasil dihapus",
      data: announcement,
    });
  } catch (error) {
    next(error);
  }
};

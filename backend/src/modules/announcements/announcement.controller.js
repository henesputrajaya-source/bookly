
import {
  createAnnouncement,
  getAllAnnouncements,
  getPublishedAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
} from "./announcement.service.js";

// ==========================================
// ANNOUNCEMENT CONTROLLER
// ==========================================

// Membuat pengumuman
export const storeAnnouncement = async (req, res, next) => {
  try {
    const announcement = await createAnnouncement(
      req.body,
      req.user.id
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

    res.status(200).json({
      success: true,
      message: "Pengumuman berhasil dihapus",
      data: announcement,
    });
  } catch (error) {
    next(error);
  }
};

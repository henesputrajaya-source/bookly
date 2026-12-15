
import {
  createStaff,
  getAllStaff,
  getStaffById,
  updateStaff,
  deactivateStaff,
  activateStaff,
  createSchedule,
  getAllSchedules,
  getSchedulesByDate,
  getScheduleById,
  updateSchedule,
  deleteSchedule,
} from "./staff-schedule.service.js";

import { createActivityLog } from "../activity-logs/activity-log.service.js";

// Helper pencatatan aktivitas
const logStaffActivity = async (userId, action, description) => {
  try {
    await createActivityLog({
      userId,
      action,
      description,
    });
  } catch (error) {
    console.error("Gagal mencatat aktivitas petugas:", error.message);
  }
};

// ==========================================
// STAFF CONTROLLER
// ==========================================

// Menambahkan petugas
export const storeStaff = async (req, res, next) => {
  try {
    const staff = await createStaff(req.body);

    await logStaffActivity(
      req.user.id,
      "CREATE_STAFF",
      `Admin menambahkan petugas dengan ID ${staff.id}.`
    );

    res.status(201).json({
      success: true,
      message: "Petugas berhasil ditambahkan",
      data: staff,
    });
  } catch (error) {
    next(error);
  }
};

// Menampilkan seluruh petugas
export const indexStaff = async (req, res, next) => {
  try {
    const staff = await getAllStaff();

    res.status(200).json({
      success: true,
      data: staff,
    });
  } catch (error) {
    next(error);
  }
};

// Menampilkan detail petugas
export const showStaff = async (req, res, next) => {
  try {
    const staff = await getStaffById(Number(req.params.id));

    res.status(200).json({
      success: true,
      data: staff,
    });
  } catch (error) {
    next(error);
  }
};

// Memperbarui data petugas
export const updateStaffData = async (req, res, next) => {
  try {
    const staff = await updateStaff(
      Number(req.params.id),
      req.body
    );

    await logStaffActivity(
      req.user.id,
      "UPDATE_STAFF",
      `Admin memperbarui data petugas dengan ID ${staff.id}.`
    );

    res.status(200).json({
      success: true,
      message: "Data petugas berhasil diperbarui",
      data: staff,
    });
  } catch (error) {
    next(error);
  }
};

// Menonaktifkan petugas
export const deactivateStaffData = async (req, res, next) => {
  try {
    const staff = await deactivateStaff(Number(req.params.id));

    await logStaffActivity(
      req.user.id,
      "DEACTIVATE_STAFF",
      `Admin menonaktifkan petugas dengan ID ${staff.id}.`
    );

    res.status(200).json({
      success: true,
      message: "Petugas berhasil dinonaktifkan",
      data: staff,
    });
  } catch (error) {
    next(error);
  }
};

// Mengaktifkan kembali petugas
export const activateStaffData = async (req, res, next) => {
  try {
    const staff = await activateStaff(Number(req.params.id));

    await logStaffActivity(
      req.user.id,
      "ACTIVATE_STAFF",
      `Admin mengaktifkan kembali petugas dengan ID ${staff.id}.`
    );

    res.status(200).json({
      success: true,
      message: "Petugas berhasil diaktifkan kembali",
      data: staff,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// STAFF SCHEDULE CONTROLLER
// ==========================================

// Menambahkan jadwal petugas
export const storeSchedule = async (req, res, next) => {
  try {
    const schedule = await createSchedule(req.body);

    await logStaffActivity(
      req.user.id,
      "CREATE_STAFF_SCHEDULE",
      `Admin menambahkan jadwal petugas dengan ID ${schedule.id}.`
    );

    res.status(201).json({
      success: true,
      message: "Jadwal petugas berhasil ditambahkan",
      data: schedule,
    });
  } catch (error) {
    next(error);
  }
};

// Menampilkan seluruh jadwal
export const indexSchedules = async (req, res, next) => {
  try {
    const schedules = await getAllSchedules();

    res.status(200).json({
      success: true,
      data: schedules,
    });
  } catch (error) {
    next(error);
  }
};

// Menampilkan jadwal berdasarkan tanggal
export const schedulesByDate = async (req, res, next) => {
  try {
    const schedules = await getSchedulesByDate(req.params.date);

    res.status(200).json({
      success: true,
      data: schedules,
    });
  } catch (error) {
    next(error);
  }
};

// Menampilkan detail jadwal
export const showSchedule = async (req, res, next) => {
  try {
    const schedule = await getScheduleById(Number(req.params.id));

    res.status(200).json({
      success: true,
      data: schedule,
    });
  } catch (error) {
    next(error);
  }
};

// Memperbarui jadwal
export const updateScheduleData = async (req, res, next) => {
  try {
    const schedule = await updateSchedule(
      Number(req.params.id),
      req.body
    );

    await logStaffActivity(
      req.user.id,
      "UPDATE_STAFF_SCHEDULE",
      `Admin memperbarui jadwal petugas dengan ID ${schedule.id}.`
    );

    res.status(200).json({
      success: true,
      message: "Jadwal berhasil diperbarui",
      data: schedule,
    });
  } catch (error) {
    next(error);
  }
};

// Menghapus jadwal
export const destroySchedule = async (req, res, next) => {
  try {
    const schedule = await deleteSchedule(Number(req.params.id));

    await logStaffActivity(
      req.user.id,
      "DELETE_STAFF_SCHEDULE",
      `Admin menghapus jadwal petugas dengan ID ${schedule.id}.`
    );

    res.status(200).json({
      success: true,
      message: "Jadwal berhasil dihapus",
      data: schedule,
    });
  } catch (error) {
    next(error);
  }
};


import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserStatus,
  getUserLoanHistory,
} from "./user.service.js";

import { createActivityLog } from "../activity-logs/activity-log.service.js";

// Helper pencatatan aktivitas
const logUserActivity = async (userId, action, description) => {
  try {
    await createActivityLog({
      userId,
      action,
      description,
    });
  } catch (error) {
    console.error("Gagal mencatat aktivitas pengguna:", error.message);
  }
};

// GET ALL MEMBERS
export const indexUsers = async (req, res, next) => {
  try {
    const users = await getAllUsers();

    return res.status(200).json({
      success: true,
      message: "Data anggota berhasil diambil.",
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// GET MEMBER DETAIL
export const showUser = async (req, res, next) => {
  try {
    const user = await getUserById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Detail anggota berhasil diambil.",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// CREATE MEMBER
export const storeUser = async (req, res, next) => {
  try {
    const user = await createUser(req.body);

    await logUserActivity(
      req.user.id,
      "CREATE_USER",
      `Admin menambahkan anggota "${user.full_name}".`
    );

    return res.status(201).json({
      success: true,
      message: "Anggota berhasil ditambahkan.",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE MEMBER
export const updateUserData = async (req, res, next) => {
  try {
    const user = await updateUser(req.params.id, req.body);

    await logUserActivity(
      req.user.id,
      "UPDATE_USER",
      `Admin memperbarui data anggota "${user.full_name}".`
    );

    return res.status(200).json({
      success: true,
      message: "Data anggota berhasil diperbarui.",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE MEMBER STATUS
export const changeUserStatus = async (req, res, next) => {
  try {
    const user = await updateUserStatus(
      req.params.id,
      req.body.is_active
    );

    const action = user.is_active
      ? "ACTIVATE_USER"
      : "DEACTIVATE_USER";

    const description = user.is_active
      ? `Admin mengaktifkan akun anggota "${user.full_name}".`
      : `Admin menonaktifkan akun anggota "${user.full_name}".`;

    await logUserActivity(req.user.id, action, description);

    return res.status(200).json({
      success: true,
      message: "Status anggota berhasil diperbarui.",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// GET MEMBER LOAN HISTORY
export const userLoanHistory = async (req, res, next) => {
  try {
    const history = await getUserLoanHistory(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Riwayat peminjaman anggota berhasil diambil.",
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

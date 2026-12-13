
import {
  getAdminDashboard,
  getMemberDashboard,
} from "./dashboard.service.js";

// ==========================================
// ADMIN DASHBOARD
// ==========================================
export const adminDashboard = async (req, res, next) => {
  try {
    const dashboard = await getAdminDashboard();

    return res.status(200).json({
      success: true,
      message: "Data dashboard admin berhasil diambil.",
      data: dashboard,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// MEMBER DASHBOARD
// ==========================================
export const memberDashboard = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const dashboard = await getMemberDashboard(userId);

    return res.status(200).json({
      success: true,
      message: "Data dashboard member berhasil diambil.",
      data: dashboard,
    });
  } catch (error) {
    next(error);
  }
};

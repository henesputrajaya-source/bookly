
import { getActivityLogs } from "./activity-log.service.js";

// ==========================================
// GET ALL ACTIVITY LOGS
// ==========================================
export const getAllActivityLogs = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const search = String(req.query.search || "").trim();

    const result = await getActivityLogs({
      page,
      limit,
      search,
    });

    return res.status(200).json({
      success: true,
      message: "Riwayat aktivitas berhasil diambil.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

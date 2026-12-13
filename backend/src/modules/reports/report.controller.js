
import {
  getReportSummary,
  getLoanReport,
  getReturnReport,
  getOverdueReport,
} from "./report.service.js";

// ==========================================
// RINGKASAN LAPORAN PERPUSTAKAAN
// ==========================================
export const getSummary = async (req, res, next) => {
  try {
    const result = await getReportSummary(req.query);

    return res.status(200).json({
      success: true,
      message: "Ringkasan laporan berhasil diambil.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// LAPORAN PEMINJAMAN
// ==========================================
export const getLoans = async (req, res, next) => {
  try {
    const result = await getLoanReport(req.query);

    return res.status(200).json({
      success: true,
      message: "Laporan peminjaman berhasil diambil.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// LAPORAN PENGEMBALIAN
// ==========================================
export const getReturns = async (req, res, next) => {
  try {
    const result = await getReturnReport(req.query);

    return res.status(200).json({
      success: true,
      message: "Laporan pengembalian berhasil diambil.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// LAPORAN KETERLAMBATAN
// ==========================================
export const getOverdue = async (req, res, next) => {
  try {
    const result = await getOverdueReport(req.query);

    return res.status(200).json({
      success: true,
      message: "Laporan keterlambatan berhasil diambil.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

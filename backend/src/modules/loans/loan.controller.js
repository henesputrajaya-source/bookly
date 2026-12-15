
import {
  createLoan,
  getLoansByUserId,
  getAllLoans,
  getLoanById,
  approveLoan,
  rejectLoan,
  borrowLoan,
  returnLoan,
} from "./loan.service.js";

import { createActivityLog } from "../activity-logs/activity-log.service.js";

// Helper pencatatan aktivitas
const logLoanActivity = async (userId, action, description) => {
  try {
    await createActivityLog({
      userId,
      action,
      description,
    });
  } catch (error) {
    console.error("Gagal mencatat aktivitas peminjaman:", error.message);
  }
};

// Mengajukan peminjaman buku (Member)
export const store = async (req, res, next) => {
  try {
    const loan = await createLoan(req.user.id, req.body);

    await logLoanActivity(
      req.user.id,
      "CREATE_LOAN",
      `${req.user.full_name} mengajukan peminjaman dengan kode ${loan.loan_code}.`
    );

    res.status(201).json({
      success: true,
      message: "Pengajuan peminjaman berhasil dibuat",
      data: loan,
    });
  } catch (error) {
    next(error);
  }
};

// Menampilkan peminjaman milik Member
export const myLoans = async (req, res, next) => {
  try {
    const loans = await getLoansByUserId(req.user.id);

    res.status(200).json({
      success: true,
      message: "Data peminjaman berhasil diambil",
      data: loans,
    });
  } catch (error) {
    next(error);
  }
};

// Menampilkan seluruh peminjaman (Admin)
export const index = async (req, res, next) => {
  try {
    const loans = await getAllLoans();

    res.status(200).json({
      success: true,
      message: "Seluruh data peminjaman berhasil diambil",
      data: loans,
    });
  } catch (error) {
    next(error);
  }
};

// Menampilkan detail peminjaman
export const show = async (req, res, next) => {
  try {
    const userId =
      req.user.role === "member" ? req.user.id : null;

    const loan = await getLoanById(req.params.id, userId);

    res.status(200).json({
      success: true,
      message: "Detail peminjaman berhasil diambil",
      data: loan,
    });
  } catch (error) {
    next(error);
  }
};

// Menyetujui pengajuan (Admin)
export const approve = async (req, res, next) => {
  try {
    const loan = await approveLoan(
      req.params.id,
      req.user.id
    );

    await logLoanActivity(
      req.user.id,
      "APPROVE_LOAN",
      `Admin menyetujui pengajuan peminjaman ${loan.loan_code}.`
    );

    res.status(200).json({
      success: true,
      message: "Pengajuan peminjaman berhasil disetujui",
      data: loan,
    });
  } catch (error) {
    next(error);
  }
};

// Menolak pengajuan (Admin)
export const reject = async (req, res, next) => {
  try {
    const loan = await rejectLoan(
      req.params.id,
      req.user.id
    );

    await logLoanActivity(
      req.user.id,
      "REJECT_LOAN",
      `Admin menolak pengajuan peminjaman ${loan.loan_code}.`
    );

    res.status(200).json({
      success: true,
      message: "Pengajuan peminjaman berhasil ditolak",
      data: loan,
    });
  } catch (error) {
    next(error);
  }
};

// Menyerahkan buku kepada Member (Admin)
export const borrow = async (req, res, next) => {
  try {
    const loan = await borrowLoan(
      req.params.id,
      req.user.id,
      req.body.due_date
    );

    await logLoanActivity(
      req.user.id,
      "BORROW_LOAN",
      `Admin menyerahkan buku untuk peminjaman ${loan.loan_code}.`
    );

    res.status(200).json({
      success: true,
      message: "Buku berhasil diserahkan kepada anggota",
      data: loan,
    });
  } catch (error) {
    next(error);
  }
};

// Memproses pengembalian buku (Admin)
export const returnBooks = async (req, res, next) => {
  try {
    const loan = await returnLoan(
      req.params.id,
      req.user.id,
      req.body.items
    );

    await logLoanActivity(
      req.user.id,
      "RETURN_LOAN",
      `Admin memproses pengembalian buku untuk peminjaman ${loan.loan_code}.`
    );

    res.status(200).json({
      success: true,
      message: "Pengembalian buku berhasil diproses",
      data: loan,
    });
  } catch (error) {
    next(error);
  }
};

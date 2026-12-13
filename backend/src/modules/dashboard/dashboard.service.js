
import pool from "../../config/database.js";

// ==========================================
// ADMIN DASHBOARD
// ==========================================
export const getAdminDashboard = async () => {
  const [
    membersResult,
    booksResult,
    categoriesResult,
    loansResult,
    recentLoansResult,
  ] = await Promise.all([
    // Total member aktif
    pool.query(`
      SELECT COUNT(*)::int AS total
      FROM users
      WHERE role = 'member'
      AND is_active = true
    `),

    // Statistik buku
    pool.query(`
      SELECT
        COUNT(*)::int AS total_titles,
        COALESCE(SUM(total_stock), 0)::int AS total_copies,
        COALESCE(SUM(available_stock), 0)::int AS available_copies
      FROM books
    `),

    // Total kategori
    pool.query(`
      SELECT COUNT(*)::int AS total
      FROM categories
    `),

    // Statistik peminjaman
    pool.query(`
      SELECT
        COUNT(*)::int AS total_loans,
        COUNT(*) FILTER (
          WHERE status = 'pending'
        )::int AS pending_loans,
        COUNT(*) FILTER (
          WHERE status = 'borrowed'
        )::int AS active_loans,
        COUNT(*) FILTER (
          WHERE status = 'borrowed'
          AND due_date < CURRENT_DATE
        )::int AS overdue_loans
      FROM loans
    `),

    // Lima peminjaman terbaru
    pool.query(`
      SELECT
        l.id,
        l.loan_code,
        l.loan_date,
        l.due_date,
        l.status,
        l.created_at,
        u.full_name AS member_name
      FROM loans l
      JOIN users u ON u.id = l.user_id
      ORDER BY l.created_at DESC
      LIMIT 5
    `),
  ]);

  return {
    statistics: {
      total_members: membersResult.rows[0].total,
      total_book_titles: booksResult.rows[0].total_titles,
      total_book_copies: booksResult.rows[0].total_copies,
      available_book_copies: booksResult.rows[0].available_copies,
      total_categories: categoriesResult.rows[0].total,
      total_loans: loansResult.rows[0].total_loans,
      pending_loans: loansResult.rows[0].pending_loans,
      active_loans: loansResult.rows[0].active_loans,
      overdue_loans: loansResult.rows[0].overdue_loans,
    },
    recent_loans: recentLoansResult.rows,
  };
};

// ==========================================
// MEMBER DASHBOARD
// ==========================================
export const getMemberDashboard = async (userId) => {
  const [
    loansResult,
    recentLoansResult,
    announcementsResult,
  ] = await Promise.all([
    // Statistik peminjaman milik member
    pool.query(
      `
        SELECT
          COUNT(*)::int AS total_loans,
          COUNT(*) FILTER (
            WHERE status = 'pending'
          )::int AS pending_loans,
          COUNT(*) FILTER (
            WHERE status = 'borrowed'
          )::int AS active_loans,
          COUNT(*) FILTER (
            WHERE status = 'borrowed'
            AND due_date < CURRENT_DATE
          )::int AS overdue_loans,
          COUNT(*) FILTER (
            WHERE status = 'returned'
          )::int AS returned_loans
        FROM loans
        WHERE user_id = $1
      `,
      [userId]
    ),

    // Lima riwayat peminjaman terbaru
    pool.query(
      `
        SELECT
          id,
          loan_code,
          loan_date,
          due_date,
          status,
          created_at
        FROM loans
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT 5
      `,
      [userId]
    ),

    // Lima pengumuman terbaru yang dipublikasikan
    pool.query(`
      SELECT
        id,
        title,
        content,
        published_at
      FROM announcements
      WHERE is_published = true
      ORDER BY published_at DESC
      LIMIT 5
    `),
  ]);

  return {
    statistics: loansResult.rows[0],
    recent_loans: recentLoansResult.rows,
    latest_announcements: announcementsResult.rows,
  };
};

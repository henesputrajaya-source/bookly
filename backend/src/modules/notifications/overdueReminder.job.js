
import cron from "node-cron";
import pool from "../../config/database.js";

// ==========================================
// OVERDUE REMINDER JOB
// ==========================================

// Membuat notifikasi untuk peminjaman yang terlambat
export const runOverdueReminderJob = async () => {
  try {
    const result = await pool.query(
      `INSERT INTO notifications (
        user_id,
        type,
        title,
        message,
        link,
        reference_type,
        reference_id
      )
      SELECT
        l.user_id,
        'loan_overdue',
        'Pengembalian Buku Terlambat',
        CONCAT(
          'Peminjaman dengan kode ',
          l.loan_code,
          ' telah melewati batas pengembalian pada ',
          TO_CHAR(l.due_date, 'DD-MM-YYYY'),
          '. Segera kembalikan buku ke perpustakaan.'
        ),
        '/anggota/peminjaman',
        'loan',
        l.id
      FROM loans l
      JOIN users u ON u.id = l.user_id
      WHERE l.status = 'borrowed'
        AND l.due_date < CURRENT_DATE
        AND u.is_active = true
      ON CONFLICT (
        user_id,
        type,
        reference_type,
        reference_id
      )
      WHERE reference_type IS NOT NULL
        AND reference_id IS NOT NULL
      DO NOTHING`
    );

    console.log(
      `Overdue reminder completed. ${result.rowCount} notification(s) created.`
    );

    return result.rowCount;
  } catch (error) {
    console.error(
      "Overdue reminder error:",
      error.message
    );

    return 0;
  }
};

// ==========================================
// SCHEDULER
// ==========================================

export const startOverdueReminderJob = () => {
  // Menjalankan pemeriksaan saat server pertama kali aktif
  runOverdueReminderJob();

  // Menjalankan pemeriksaan otomatis setiap hari pukul 07.00 WIB
  const job = cron.schedule(
    "0 7 * * *",
    async () => {
      await runOverdueReminderJob();
    },
    {
      timezone: "Asia/Jakarta",
      noOverlap: true,
    }
  );

  console.log(
    "Overdue reminder scheduler activated (07:00 WIB)."
  );

  return job;
};

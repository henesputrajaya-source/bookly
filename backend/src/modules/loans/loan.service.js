
import pool from "../../config/database.js";
import { randomBytes } from "crypto";

// Membuat kode peminjaman unik
const generateLoanCode = () => {
  return `BL-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;
};

// Membuat notifikasi dalam transaksi peminjaman
const createLoanNotification = async (
  client,
  {
    userId,
    type,
    title,
    message,
    loanId,
  }
) => {
  await client.query(
    `INSERT INTO notifications (
      user_id,
      type,
      title,
      message,
      link,
      reference_type,
      reference_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    ON CONFLICT (
      user_id,
      type,
      reference_type,
      reference_id
    )
    WHERE reference_type IS NOT NULL
      AND reference_id IS NOT NULL
    DO NOTHING`,
    [
      userId,
      type,
      title,
      message,
      "/anggota/peminjaman",
      "loan",
      loanId,
    ]
  );
};

// Mengajukan peminjaman buku
export const createLoan = async (userId, data) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Menggabungkan buku dengan ID yang sama
    const groupedItems = new Map();

    for (const item of data.items) {
      const currentQuantity = groupedItems.get(item.book_id) || 0;

      groupedItems.set(
        item.book_id,
        currentQuantity + item.quantity
      );
    }

    // Memastikan semua buku tersedia
    for (const [bookId, quantity] of groupedItems) {
      const bookResult = await client.query(
        `SELECT id, title, available_stock
         FROM books
         WHERE id = $1`,
        [bookId]
      );

      if (bookResult.rows.length === 0) {
        const error = new Error(
          `Buku dengan ID ${bookId} tidak ditemukan`
        );
        error.statusCode = 404;
        throw error;
      }

      const book = bookResult.rows[0];

      if (book.available_stock < quantity) {
        const error = new Error(
          `Stok buku "${book.title}" tidak mencukupi`
        );
        error.statusCode = 400;
        throw error;
      }
    }

    // Membuat pengajuan peminjaman
    const loanResult = await client.query(
      `INSERT INTO loans (
        loan_code,
        user_id,
        notes
      )
      VALUES ($1, $2, $3)
      RETURNING *`,
      [
        generateLoanCode(),
        userId,
        data.notes ?? null,
      ]
    );

    const loan = loanResult.rows[0];

    // Menyimpan daftar buku yang diajukan
    for (const [bookId, quantity] of groupedItems) {
      await client.query(
        `INSERT INTO loan_items (
          loan_id,
          book_id,
          quantity
        )
        VALUES ($1, $2, $3)`,
        [loan.id, bookId, quantity]
      );
    }

    // Membuat notifikasi pengajuan peminjaman
    await createLoanNotification(client, {
      userId,
      type: "loan_submitted",
      title: "Pengajuan Peminjaman Berhasil",
      message: `Pengajuan peminjaman dengan kode ${loan.loan_code} berhasil dikirim dan sedang menunggu persetujuan admin.`,
      loanId: loan.id,
    });

    await client.query("COMMIT");

    return loan;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Menampilkan peminjaman milik anggota
export const getLoansByUserId = async (userId) => {
  const result = await pool.query(
    `SELECT
      l.id,
      l.loan_code,
      l.user_id,
      l.loan_date,
      l.due_date,
      l.status,
      l.notes,
      l.created_at,
      COALESCE(
        json_agg(
          json_build_object(
            'id', li.id,
            'book_id', b.id,
            'title', b.title,
            'author', b.author,
            'quantity', li.quantity,
            'returned_quantity', li.returned_quantity
          )
        ) FILTER (WHERE li.id IS NOT NULL),
        '[]'
      ) AS items
    FROM loans l
    LEFT JOIN loan_items li ON li.loan_id = l.id
    LEFT JOIN books b ON b.id = li.book_id
    WHERE l.user_id = $1
    GROUP BY l.id
    ORDER BY l.created_at DESC`,
    [userId]
  );

  return result.rows;
};

// Menampilkan seluruh peminjaman (Admin)
export const getAllLoans = async () => {
  const result = await pool.query(
    `SELECT
      l.id,
      l.loan_code,
      l.user_id,
      u.full_name AS member_name,
      l.processed_by,
      l.loan_date,
      l.due_date,
      l.status,
      l.notes,
      l.created_at,
      COALESCE(
        json_agg(
          json_build_object(
            'id', li.id,
            'book_id', b.id,
            'title', b.title,
            'quantity', li.quantity,
            'returned_quantity', li.returned_quantity
          )
        ) FILTER (WHERE li.id IS NOT NULL),
        '[]'
      ) AS items
    FROM loans l
    JOIN users u ON u.id = l.user_id
    LEFT JOIN loan_items li ON li.loan_id = l.id
    LEFT JOIN books b ON b.id = li.book_id
    GROUP BY l.id, u.full_name
    ORDER BY l.created_at DESC`
  );

  return result.rows;
};

// Menampilkan detail peminjaman
export const getLoanById = async (id, userId = null) => {
  let query = `
    SELECT
      l.id,
      l.loan_code,
      l.user_id,
      u.full_name AS member_name,
      l.processed_by,
      l.loan_date,
      l.due_date,
      l.status,
      l.notes,
      l.created_at,
      COALESCE(
        json_agg(
          json_build_object(
            'id', li.id,
            'book_id', b.id,
            'title', b.title,
            'quantity', li.quantity,
            'returned_quantity', li.returned_quantity
          )
        ) FILTER (WHERE li.id IS NOT NULL),
        '[]'
      ) AS items
    FROM loans l
    JOIN users u ON u.id = l.user_id
    LEFT JOIN loan_items li ON li.loan_id = l.id
    LEFT JOIN books b ON b.id = li.book_id
    WHERE l.id = $1
  `;

  const params = [id];

  // Jika anggota, hanya boleh melihat peminjamannya sendiri
  if (userId !== null) {
    query += " AND l.user_id = $2";
    params.push(userId);
  }

  query += `
    GROUP BY l.id, u.full_name
  `;

  const result = await pool.query(query, params);

  if (result.rows.length === 0) {
    const error = new Error("Data peminjaman tidak ditemukan");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};

// Menyetujui pengajuan peminjaman (Admin)
export const approveLoan = async (loanId, adminId) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Mengunci data pengajuan
    const loanResult = await client.query(
      `SELECT id, status, user_id, loan_code
       FROM loans
       WHERE id = $1
       FOR UPDATE`,
      [loanId]
    );

    if (loanResult.rows.length === 0) {
      const error = new Error("Data peminjaman tidak ditemukan");
      error.statusCode = 404;
      throw error;
    }

    if (loanResult.rows[0].status !== "pending") {
      const error = new Error(
        "Hanya pengajuan berstatus pending yang dapat disetujui"
      );
      error.statusCode = 400;
      throw error;
    }

    const result = await client.query(
      `UPDATE loans
       SET status = 'approved',
           processed_by = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [adminId, loanId]
    );

    // Membuat notifikasi persetujuan peminjaman
    await createLoanNotification(client, {
      userId: loanResult.rows[0].user_id,
      type: "loan_approved",
      title: "Peminjaman Disetujui",
      message: `Pengajuan peminjaman dengan kode ${loanResult.rows[0].loan_code} telah disetujui. Silakan menunggu proses penyerahan buku.`,
      loanId,
    });

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Menolak pengajuan peminjaman (Admin)
export const rejectLoan = async (loanId, adminId) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const loanResult = await client.query(
      `SELECT id, status, user_id, loan_code
       FROM loans
       WHERE id = $1
       FOR UPDATE`,
      [loanId]
    );

    if (loanResult.rows.length === 0) {
      const error = new Error("Data peminjaman tidak ditemukan");
      error.statusCode = 404;
      throw error;
    }

    if (loanResult.rows[0].status !== "pending") {
      const error = new Error(
        "Hanya pengajuan berstatus pending yang dapat ditolak"
      );
      error.statusCode = 400;
      throw error;
    }

    const result = await client.query(
      `UPDATE loans
       SET status = 'rejected',
           processed_by = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [adminId, loanId]
    );

    // Membuat notifikasi penolakan peminjaman
    await createLoanNotification(client, {
      userId: loanResult.rows[0].user_id,
      type: "loan_rejected",
      title: "Pengajuan Peminjaman Ditolak",
      message: `Pengajuan peminjaman dengan kode ${loanResult.rows[0].loan_code} telah ditolak oleh admin.`,
      loanId,
    });

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Menyerahkan buku kepada anggota (Admin)
export const borrowLoan = async (loanId, adminId, dueDate) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Mengunci data peminjaman
    const loanResult = await client.query(
      `SELECT id, status, user_id, loan_code
       FROM loans
       WHERE id = $1
       FOR UPDATE`,
      [loanId]
    );

    if (loanResult.rows.length === 0) {
      const error = new Error("Data peminjaman tidak ditemukan");
      error.statusCode = 404;
      throw error;
    }

    if (loanResult.rows[0].status !== "approved") {
      const error = new Error(
        "Hanya peminjaman yang sudah disetujui yang dapat diserahkan"
      );
      error.statusCode = 400;
      throw error;
    }

    // Mengambil daftar buku dan mengunci stoknya
    const itemsResult = await client.query(
      `SELECT
        li.book_id,
        li.quantity,
        b.title,
        b.available_stock
       FROM loan_items li
       JOIN books b ON b.id = li.book_id
       WHERE li.loan_id = $1
       ORDER BY li.book_id
       FOR UPDATE OF b`,
      [loanId]
    );

    if (itemsResult.rows.length === 0) {
      const error = new Error("Daftar buku peminjaman kosong");
      error.statusCode = 400;
      throw error;
    }

    // Memastikan stok masih mencukupi
    for (const item of itemsResult.rows) {
      if (item.available_stock < item.quantity) {
        const error = new Error(
          `Stok buku "${item.title}" tidak mencukupi`
        );
        error.statusCode = 400;
        throw error;
      }
    }

    // Mengurangi stok setiap buku
    for (const item of itemsResult.rows) {
      await client.query(
        `UPDATE books
         SET available_stock = available_stock - $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [item.quantity, item.book_id]
      );
    }

    // Mengubah status menjadi borrowed
    const result = await client.query(
      `UPDATE loans
       SET status = 'borrowed',
           loan_date = CURRENT_DATE,
           due_date = $1,
           processed_by = $2,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING *`,
      [dueDate, adminId, loanId]
    );

    // Membuat notifikasi penyerahan buku
    await createLoanNotification(client, {
      userId: loanResult.rows[0].user_id,
      type: "loan_borrowed",
      title: "Buku Telah Diserahkan",
      message: `Buku untuk peminjaman dengan kode ${loanResult.rows[0].loan_code} telah diserahkan. Silakan perhatikan tanggal pengembaliannya: ${result.rows[0].due_date}.`,
      loanId,
    });

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Memproses pengembalian buku (Admin)
export const returnLoan = async (loanId, adminId, items) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Mengunci data peminjaman
    const loanResult = await client.query(
      `SELECT id, status, user_id, loan_code
       FROM loans
       WHERE id = $1
       FOR UPDATE`,
      [loanId]
    );

    if (loanResult.rows.length === 0) {
      const error = new Error("Data peminjaman tidak ditemukan");
      error.statusCode = 404;
      throw error;
    }

    if (loanResult.rows[0].status !== "borrowed") {
      const error = new Error(
        "Hanya buku yang sedang dipinjam yang dapat dikembalikan"
      );
      error.statusCode = 400;
      throw error;
    }

    for (const item of items) {
      // Mengunci item peminjaman
      const itemResult = await client.query(
        `SELECT
          id,
          book_id,
          quantity,
          returned_quantity
         FROM loan_items
         WHERE id = $1 AND loan_id = $2
         FOR UPDATE`,
        [item.loan_item_id, loanId]
      );

      if (itemResult.rows.length === 0) {
        const error = new Error(
          `Item peminjaman ${item.loan_item_id} tidak ditemukan`
        );
        error.statusCode = 404;
        throw error;
      }

      const loanItem = itemResult.rows[0];
      const remainingQuantity =
        loanItem.quantity - loanItem.returned_quantity;

      // Memastikan jumlah pengembalian sesuai sisa buku
      if (
        item.quantity < 1 ||
        item.quantity > remainingQuantity
      ) {
        const error = new Error(
          `Jumlah pengembalian tidak valid. Sisa buku: ${remainingQuantity}`
        );
        error.statusCode = 400;
        throw error;
      }

      if (!["good", "damaged", "lost"].includes(item.condition)) {
        const error = new Error(
          "Kondisi buku harus good, damaged, atau lost"
        );
        error.statusCode = 400;
        throw error;
      }

      // Mengunci data buku
      const bookResult = await client.query(
        `SELECT id
         FROM books
         WHERE id = $1
         FOR UPDATE`,
        [loanItem.book_id]
      );

      if (bookResult.rows.length === 0) {
        const error = new Error("Data buku tidak ditemukan");
        error.statusCode = 404;
        throw error;
      }

      // Buku dalam kondisi baik: kembalikan ke stok tersedia
      if (item.condition === "good") {
        await client.query(
          `UPDATE books
           SET available_stock = available_stock + $1,
               updated_at = CURRENT_TIMESTAMP
           WHERE id = $2`,
          [item.quantity, loanItem.book_id]
        );
      }

      // Buku dalam kondisi rusak: tidak menambah stok tersedia
      if (item.condition === "damaged") {
        // Stok tidak diubah karena buku tidak layak dipinjam.
      }

      // Buku hilang: kurangi stok total dan cegah nilai negatif
      if (item.condition === "lost") {
        const updateResult = await client.query(
          `UPDATE books
           SET total_stock = total_stock - $1,
               updated_at = CURRENT_TIMESTAMP
           WHERE id = $2
             AND total_stock >= $1`,
          [item.quantity, loanItem.book_id]
        );

        if (updateResult.rowCount === 0) {
          const error = new Error(
            "Stok total buku tidak mencukupi untuk pengurangan."
          );
          error.statusCode = 400;
          throw error;
        }
      }

      // Mencatat setiap transaksi pengembalian
      await client.query(
        `INSERT INTO loan_returns (
          loan_item_id,
          quantity,
          return_condition,
          processed_by
        )
        VALUES ($1, $2, $3, $4)`,
        [
          item.loan_item_id,
          item.quantity,
          item.condition,
          adminId,
        ]
      );

      // Memperbarui jumlah buku yang sudah dikembalikan
      await client.query(
        `UPDATE loan_items
         SET returned_quantity = returned_quantity + $1,
             return_condition = $2,
             returned_at = CURRENT_TIMESTAMP
         WHERE id = $3`,
        [
          item.quantity,
          item.condition,
          item.loan_item_id,
        ]
      );
    }

    // Memeriksa apakah seluruh buku sudah dikembalikan
    const remainingResult = await client.query(
      `SELECT COUNT(*) AS remaining
       FROM loan_items
       WHERE loan_id = $1
         AND returned_quantity < quantity`,
      [loanId]
    );

    const allReturned =
      Number(remainingResult.rows[0].remaining) === 0;

    // Mengubah status peminjaman jika seluruh buku selesai dikembalikan
    const result = await client.query(
      `UPDATE loans
       SET status = $1,
           processed_by = $2,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING *`,
      [
        allReturned ? "returned" : "borrowed",
        adminId,
        loanId,
      ]
    );

    // Notifikasi hanya dibuat jika seluruh buku sudah dikembalikan
    if (allReturned) {
      await createLoanNotification(client, {
        userId: loanResult.rows[0].user_id,
        type: "loan_returned",
        title: "Pengembalian Buku Selesai",
        message: `Seluruh buku pada peminjaman dengan kode ${loanResult.rows[0].loan_code} telah berhasil dikembalikan.`,
        loanId,
      });
    }

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

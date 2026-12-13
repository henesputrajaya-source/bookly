
import pool from "../../config/database.js";

// ==========================================
// HELPER FILTER TANGGAL
// ==========================================
const addDateFilters = (
  conditions,
  params,
  column,
  startDate,
  endDate
) => {
  if (startDate) {
    params.push(startDate);
    conditions.push(
      `${column} >= $${params.length}::date`
    );
  }

  if (endDate) {
    params.push(endDate);
    conditions.push(
      `${column} < ($${params.length}::date + INTERVAL '1 day')`
    );
  }
};

// ==========================================
// HELPER PENCARIAN
// ==========================================
const addSearchFilter = (
  conditions,
  params,
  search,
  expressions
) => {
  if (!search || !search.trim()) {
    return;
  }

  params.push(`%${search.trim()}%`);

  const placeholder = `$${params.length}`;

  const searchConditions = expressions.map(
    (expression) => `${expression} ILIKE ${placeholder}`
  );

  conditions.push(`(${searchConditions.join(" OR ")})`);
};

// ==========================================
// HELPER PAGINATION
// ==========================================
const getPagination = (page, limit) => {
  const currentPage = Math.max(
    1,
    Number.parseInt(page, 10) || 1
  );

  const perPage = Math.min(
    100,
    Math.max(1, Number.parseInt(limit, 10) || 20)
  );

  return {
    page: currentPage,
    limit: perPage,
    offset: (currentPage - 1) * perPage,
  };
};

// ==========================================
// LAPORAN PEMINJAMAN
// ==========================================
export const getLoanReport = async (filters = {}) => {
  const {
    start_date,
    end_date,
    status,
    search,
    page,
    limit,
  } = filters;

  const conditions = [];
  const params = [];

  // Filter berdasarkan tanggal pengajuan
  addDateFilters(
    conditions,
    params,
    "l.created_at",
    start_date,
    end_date
  );

  // Filter status peminjaman
  if (status) {
    params.push(status);
    conditions.push(`l.status = $${params.length}`);
  }

  // Pencarian berdasarkan anggota, email, NIS,
  // kode peminjaman, dan judul buku
  addSearchFilter(
    conditions,
    params,
    search,
    [
      "l.loan_code",
      "u.full_name",
      "u.email",
      "u.student_number",
    ]
  );

  if (search && search.trim()) {
    const searchPlaceholder = `$${params.length}`;

    conditions[conditions.length - 1] =
      `(
        ${conditions[conditions.length - 1].slice(1, -1)}
        OR EXISTS (
          SELECT 1
          FROM loan_items search_li
          JOIN books search_b
            ON search_b.id = search_li.book_id
          WHERE search_li.loan_id = l.id
            AND search_b.title ILIKE ${searchPlaceholder}
        )
      )`;
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const pagination = getPagination(page, limit);

  // Menghitung jumlah seluruh data
  const countResult = await pool.query(
    `
      SELECT COUNT(*)::int AS total
      FROM loans l
      JOIN users u ON u.id = l.user_id
      ${whereClause}
    `,
    params
  );

  // Mengambil data laporan
  const dataParams = [
    ...params,
    pagination.limit,
    pagination.offset,
  ];

  const result = await pool.query(
    `
      SELECT
        l.id,
        l.loan_code,
        l.user_id,
        u.full_name AS member_name,
        u.email AS member_email,
        u.student_number,
        u.class_name,
        l.processed_by,
        p.full_name AS processed_by_name,
        l.loan_date,
        l.due_date,
        l.status,
        l.notes,
        l.created_at,
        l.updated_at,

        COALESCE(
          jsonb_agg(
            jsonb_build_object(
              'id', li.id,
              'book_id', b.id,
              'title', b.title,
              'author', b.author,
              'quantity', li.quantity,
              'returned_quantity', li.returned_quantity,
              'remaining_quantity',
                li.quantity - li.returned_quantity
            )
          ) FILTER (WHERE li.id IS NOT NULL),
          '[]'::jsonb
        ) AS items,

        COALESCE(SUM(li.quantity), 0)::int
          AS total_book_copies

      FROM loans l

      JOIN users u
        ON u.id = l.user_id

      LEFT JOIN users p
        ON p.id = l.processed_by

      LEFT JOIN loan_items li
        ON li.loan_id = l.id

      LEFT JOIN books b
        ON b.id = li.book_id

      ${whereClause}

      GROUP BY l.id, u.id, p.id

      ORDER BY l.created_at DESC, l.id DESC

      LIMIT $${params.length + 1}
      OFFSET $${params.length + 2}
    `,
    dataParams
  );

  return {
    items: result.rows,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total: countResult.rows[0].total,
      total_pages: Math.ceil(
        countResult.rows[0].total / pagination.limit
      ),
    },
  };
};

// ==========================================
// LAPORAN PENGEMBALIAN
// ==========================================
export const getReturnReport = async (filters = {}) => {
  const {
    start_date,
    end_date,
    return_condition,
    search,
    page,
    limit,
  } = filters;

  const conditions = [];
  const params = [];

  // Filter berdasarkan tanggal pengembalian
  addDateFilters(
    conditions,
    params,
    "lr.returned_at",
    start_date,
    end_date
  );

  // Filter kondisi buku
  if (return_condition) {
    params.push(return_condition);
    conditions.push(
      `lr.return_condition = $${params.length}`
    );
  }

  // Pencarian pengembalian
  addSearchFilter(
    conditions,
    params,
    search,
    [
      "l.loan_code",
      "u.full_name",
      "u.email",
      "u.student_number",
      "b.title",
    ]
  );

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const pagination = getPagination(page, limit);

  const baseQuery = `
    FROM loan_returns lr

    JOIN loan_items li
      ON li.id = lr.loan_item_id

    JOIN loans l
      ON l.id = li.loan_id

    JOIN users u
      ON u.id = l.user_id

    JOIN books b
      ON b.id = li.book_id

    LEFT JOIN users p
      ON p.id = lr.processed_by

    ${whereClause}
  `;

  // Menghitung jumlah riwayat pengembalian
  const countResult = await pool.query(
    `
      SELECT COUNT(*)::int AS total
      ${baseQuery}
    `,
    params
  );

  const dataParams = [
    ...params,
    pagination.limit,
    pagination.offset,
  ];

  // Mengambil detail riwayat pengembalian
  const result = await pool.query(
    `
      SELECT
        lr.id,
        lr.loan_item_id,
        li.loan_id,
        l.loan_code,

        l.user_id,
        u.full_name AS member_name,
        u.email AS member_email,
        u.student_number,
        u.class_name,

        li.book_id,
        b.title AS book_title,
        b.author,

        li.quantity AS borrowed_quantity,
        lr.quantity AS returned_quantity,

        lr.return_condition,
        lr.processed_by,
        p.full_name AS processed_by_name,
        lr.returned_at,
        l.due_date

      ${baseQuery}

      ORDER BY lr.returned_at DESC, lr.id DESC

      LIMIT $${params.length + 1}
      OFFSET $${params.length + 2}
    `,
    dataParams
  );

  return {
    items: result.rows,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total: countResult.rows[0].total,
      total_pages: Math.ceil(
        countResult.rows[0].total / pagination.limit
      ),
    },
  };
};

// ==========================================
// LAPORAN KETERLAMBATAN
// ==========================================
export const getOverdueReport = async (filters = {}) => {
  const {
    start_date,
    end_date,
    search,
    page,
    limit,
  } = filters;

  const conditions = [
    "l.status = 'borrowed'",
    "l.due_date IS NOT NULL",
    "l.due_date::date < CURRENT_DATE",
  ];

  const params = [];

  // Filter berdasarkan tanggal jatuh tempo
  addDateFilters(
    conditions,
    params,
    "l.due_date",
    start_date,
    end_date
  );

  // Pencarian anggota dan buku
  addSearchFilter(
    conditions,
    params,
    search,
    [
      "l.loan_code",
      "u.full_name",
      "u.email",
      "u.student_number",
    ]
  );

  if (search && search.trim()) {
    const searchPlaceholder = `$${params.length}`;

    conditions[conditions.length - 1] =
      `(
        ${conditions[conditions.length - 1].slice(1, -1)}
        OR EXISTS (
          SELECT 1
          FROM loan_items search_li
          JOIN books search_b
            ON search_b.id = search_li.book_id
          WHERE search_li.loan_id = l.id
            AND search_li.returned_quantity < search_li.quantity
            AND search_b.title ILIKE ${searchPlaceholder}
        )
      )`;
  }

  const whereClause = `WHERE ${conditions.join(" AND ")}`;

  const pagination = getPagination(page, limit);

  const countResult = await pool.query(
    `
      SELECT COUNT(*)::int AS total
      FROM loans l
      JOIN users u ON u.id = l.user_id
      ${whereClause}
    `,
    params
  );

  const dataParams = [
    ...params,
    pagination.limit,
    pagination.offset,
  ];

  const result = await pool.query(
    `
      SELECT
        l.id,
        l.loan_code,
        l.user_id,

        u.full_name AS member_name,
        u.email AS member_email,
        u.student_number,
        u.class_name,

        l.loan_date,
        l.due_date,
        l.status,

        (CURRENT_DATE - l.due_date::date)::int
          AS days_overdue,

        COALESCE(
          jsonb_agg(
            jsonb_build_object(
              'loan_item_id', li.id,
              'book_id', b.id,
              'title', b.title,
              'author', b.author,
              'borrowed_quantity', li.quantity,
              'returned_quantity', li.returned_quantity,
              'remaining_quantity',
                li.quantity - li.returned_quantity
            )
          ) FILTER (WHERE li.id IS NOT NULL),
          '[]'::jsonb
        ) AS items

      FROM loans l

      JOIN users u
        ON u.id = l.user_id

      LEFT JOIN loan_items li
        ON li.loan_id = l.id
        AND li.returned_quantity < li.quantity

      LEFT JOIN books b
        ON b.id = li.book_id

      ${whereClause}

      GROUP BY l.id, u.id

      ORDER BY l.due_date ASC, l.id ASC

      LIMIT $${params.length + 1}
      OFFSET $${params.length + 2}
    `,
    dataParams
  );

  return {
    items: result.rows,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total: countResult.rows[0].total,
      total_pages: Math.ceil(
        countResult.rows[0].total / pagination.limit
      ),
    },
  };
};

// ==========================================
// RINGKASAN LAPORAN PERPUSTAKAAN
// ==========================================
export const getReportSummary = async (filters = {}) => {
  const { start_date, end_date } = filters;

  // Filter pengajuan berdasarkan created_at
  const loanConditions = [];
  const loanParams = [];

  addDateFilters(
    loanConditions,
    loanParams,
    "l.created_at",
    start_date,
    end_date
  );

  const loanWhereClause = loanConditions.length
    ? `WHERE ${loanConditions.join(" AND ")}`
    : "";

  // Filter pengembalian berdasarkan returned_at
  const returnConditions = [];
  const returnParams = [];

  addDateFilters(
    returnConditions,
    returnParams,
    "lr.returned_at",
    start_date,
    end_date
  );

  const returnWhereClause = returnConditions.length
    ? `WHERE ${returnConditions.join(" AND ")}`
    : "";

  // Filter keterlambatan berdasarkan due_date
  const overdueConditions = [
    "l.status = 'borrowed'",
    "l.due_date IS NOT NULL",
    "l.due_date::date < CURRENT_DATE",
  ];

  const overdueParams = [];

  addDateFilters(
    overdueConditions,
    overdueParams,
    "l.due_date",
    start_date,
    end_date
  );

  const overdueWhereClause =
    `WHERE ${overdueConditions.join(" AND ")}`;

  // Mengambil seluruh ringkasan secara paralel
  const [
    loansResult,
    returnsResult,
    overdueResult,
  ] = await Promise.all([
    pool.query(
      `
        SELECT
          COUNT(DISTINCT l.id)::int AS total_loans,

          COUNT(DISTINCT l.id)
            FILTER (WHERE l.status = 'pending')::int
            AS pending_loans,

          COUNT(DISTINCT l.id)
            FILTER (WHERE l.status = 'approved')::int
            AS approved_loans,

          COUNT(DISTINCT l.id)
            FILTER (WHERE l.status = 'borrowed')::int
            AS borrowed_loans,

          COUNT(DISTINCT l.id)
            FILTER (WHERE l.status = 'returned')::int
            AS returned_loans,

          COUNT(DISTINCT l.id)
            FILTER (WHERE l.status = 'rejected')::int
            AS rejected_loans,

          COALESCE(SUM(li.quantity), 0)::int
            AS total_requested_books

        FROM loans l

        LEFT JOIN loan_items li
          ON li.loan_id = l.id

        ${loanWhereClause}
      `,
      loanParams
    ),

    pool.query(
      `
        SELECT
          COUNT(*)::int AS total_return_transactions,

          COALESCE(SUM(lr.quantity), 0)::int
            AS total_returned_books

        FROM loan_returns lr

        ${returnWhereClause}
      `,
      returnParams
    ),

    pool.query(
      `
        SELECT COUNT(*)::int AS overdue_loans
        FROM loans l
        ${overdueWhereClause}
      `,
      overdueParams
    ),
  ]);

  return {
    ...loansResult.rows[0],
    ...returnsResult.rows[0],
    ...overdueResult.rows[0],
  };
};

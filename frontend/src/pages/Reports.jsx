
import { useEffect, useState } from "react";
import {
  BookOpen,
  BookCheck,
  Clock,
  FileText,
  RotateCcw,
  Search,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
} from "lucide-react";

import api from "../services/api";
import { getErrorMessage } from "../utils/errors";
import ReportExportActions from "../components/ReportExportActions";

import "./Reports.css";

const INITIAL_FILTERS = {
  start_date: "",
  end_date: "",
  status: "",
  return_condition: "",
  search: "",
};

const INITIAL_PAGINATION = {
  page: 1,
  limit: 20,
  total: 0,
  total_pages: 0,
};

const STATUS_LABELS = {
  pending: "Menunggu",
  approved: "Disetujui",
  rejected: "Ditolak",
  borrowed: "Dipinjam",
  returned: "Dikembalikan",
};

const CONDITION_LABELS = {
  good: "Baik",
  damaged: "Rusak",
  lost: "Hilang",
};

function formatNumber(value) {
  return Number(value || 0).toLocaleString("id-ID");
}

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Reports() {
  const [activeReport, setActiveReport] = useState("summary");

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(INITIAL_FILTERS);

  const [summary, setSummary] = useState(null);
  const [rows, setRows] = useState([]);

  const [pagination, setPagination] = useState(INITIAL_PAGINATION);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // ==========================================
  // MENGAMBIL DATA LAPORAN
  // ==========================================
  useEffect(() => {
    let cancelled = false;

    const fetchReport = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {};

        if (appliedFilters.start_date) {
          params.start_date = appliedFilters.start_date;
        }

        if (appliedFilters.end_date) {
          params.end_date = appliedFilters.end_date;
        }

        // RINGKASAN
        if (activeReport === "summary") {
          const response = await api.get("/reports/summary", {
            params,
          });

          if (!cancelled) {
            setSummary(response.data?.data ?? {});
          }

          return;
        }

        // PAGINATION
        params.page = pagination.page;
        params.limit = pagination.limit;

        // PENCARIAN
        if (appliedFilters.search.trim()) {
          params.search = appliedFilters.search.trim();
        }

        let endpoint = "/reports/loans";

        // LAPORAN PEMINJAMAN
        if (activeReport === "loans") {
          if (appliedFilters.status) {
            params.status = appliedFilters.status;
          }
        }

        // LAPORAN PENGEMBALIAN
        if (activeReport === "returns") {
          endpoint = "/reports/returns";

          if (appliedFilters.return_condition) {
            params.return_condition =
              appliedFilters.return_condition;
          }
        }

        // LAPORAN KETERLAMBATAN
        if (activeReport === "overdue") {
          endpoint = "/reports/overdue";
        }

        const response = await api.get(endpoint, { params });

        if (!cancelled) {
          const result = response.data?.data ?? {};

          setRows(
            Array.isArray(result.items)
              ? result.items
              : []
          );

          setPagination(
            result.pagination ?? INITIAL_PAGINATION
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            getErrorMessage(
              err,
              "Gagal mengambil data laporan."
            )
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchReport();

    return () => {
      cancelled = true;
    };
  }, [
    activeReport,
    appliedFilters,
    pagination.page,
    pagination.limit,
    reloadKey,
  ]);

  // ==========================================
  // FILTER
  // ==========================================
  const updateFilter = (field, value) => {
    setFilters((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleApplyFilter = () => {
    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));

    setAppliedFilters({ ...filters });
  };

  const handleResetFilter = () => {
    setFilters({ ...INITIAL_FILTERS });
    setAppliedFilters({ ...INITIAL_FILTERS });

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  };

  const handlePageChange = (nextPage) => {
    if (
      nextPage < 1 ||
      nextPage > pagination.total_pages
    ) {
      return;
    }

    setPagination((previous) => ({
      ...previous,
      page: nextPage,
    }));
  };

  // ==========================================
  // RENDER STATUS
  // ==========================================
  const renderStatus = (status) => (
    <span className={`report-status status-${status}`}>
      {STATUS_LABELS[status] || status || "-"}
    </span>
  );

  const renderCondition = (condition) => (
    <span
      className={`report-condition condition-${condition}`}
    >
      {CONDITION_LABELS[condition] || condition || "-"}
    </span>
  );

  // ==========================================
  // KARTU RINGKASAN
  // ==========================================
  const summaryCards = [
    {
      label: "Total Peminjaman",
      value: summary?.total_loans,
      icon: FileText,
    },
    {
      label: "Total Buku Diajukan",
      value: summary?.total_requested_books,
      icon: BookOpen,
    },
    {
      label: "Menunggu Persetujuan",
      value: summary?.pending_loans,
      icon: Clock,
    },
    {
      label: "Disetujui",
      value: summary?.approved_loans,
      icon: BookCheck,
    },
    {
      label: "Sedang Dipinjam",
      value: summary?.borrowed_loans,
      icon: BookOpen,
    },
    {
      label: "Sudah Dikembalikan",
      value: summary?.returned_loans,
      icon: RotateCcw,
    },
    {
      label: "Ditolak",
      value: summary?.rejected_loans,
      icon: AlertTriangle,
    },
    {
      label: "Transaksi Pengembalian",
      value: summary?.total_return_transactions,
      icon: RefreshCw,
    },
    {
      label: "Buku Dikembalikan",
      value: summary?.total_returned_books,
      icon: BookCheck,
    },
    {
      label: "Peminjaman Terlambat",
      value: summary?.overdue_loans,
      icon: Clock,
    },
  ];

  // ==========================================
  // JUDUL LAPORAN
  // ==========================================
  const reportTitles = {
    summary: "Ringkasan Perpustakaan",
    loans: "Laporan Peminjaman",
    returns: "Laporan Pengembalian",
    overdue: "Laporan Keterlambatan",
  };

  return (
    <section className="reports-page">
      {/* HEADER */}
      <div className="reports-header">
        <div>
          <span className="reports-eyebrow">
            BOOKLY REPORT CENTER
          </span>

          <h2>Laporan Perpustakaan</h2>

          <p>
            Pantau aktivitas peminjaman, pengembalian,
            dan keterlambatan buku perpustakaan.
          </p>
        </div>

        <ReportExportActions
          reportType={activeReport}
          filters={appliedFilters}
          summary={summary}
          disabled={loading}
        />
      </div>

      {/* TAB LAPORAN */}
      <div className="reports-tabs">
        <button
          type="button"
          className={activeReport === "summary" ? "active" : ""}
          onClick={() => setActiveReport("summary")}
        >
          <FileText size={17} />
          Ringkasan
        </button>

        <button
          type="button"
          className={activeReport === "loans" ? "active" : ""}
          onClick={() => {
            setActiveReport("loans");
            setPagination(INITIAL_PAGINATION);
          }}
        >
          <BookOpen size={17} />
          Peminjaman
        </button>

        <button
          type="button"
          className={activeReport === "returns" ? "active" : ""}
          onClick={() => {
            setActiveReport("returns");
            setPagination(INITIAL_PAGINATION);
          }}
        >
          <RotateCcw size={17} />
          Pengembalian
        </button>

        <button
          type="button"
          className={activeReport === "overdue" ? "active" : ""}
          onClick={() => {
            setActiveReport("overdue");
            setPagination(INITIAL_PAGINATION);
          }}
        >
          <Clock size={17} />
          Keterlambatan
        </button>
      </div>

      {/* JUDUL LAPORAN */}
      <div className="reports-section-heading">
        <div>
          <h3>{reportTitles[activeReport]}</h3>

          <p>
            {activeReport === "summary"
              ? "Ringkasan aktivitas perpustakaan berdasarkan periode."
              : "Gunakan filter untuk menemukan data laporan yang dibutuhkan."}
          </p>
        </div>
      </div>

      {/* FILTER */}
      <div className="reports-filter">
        <div className="reports-filter-field">
          <label htmlFor="report-start-date">
            Tanggal Awal
          </label>

          <input
            id="report-start-date"
            type="date"
            value={filters.start_date}
            max={filters.end_date || undefined}
            onChange={(event) =>
              updateFilter("start_date", event.target.value)
            }
          />
        </div>

        <div className="reports-filter-field">
          <label htmlFor="report-end-date">
            Tanggal Akhir
          </label>

          <input
            id="report-end-date"
            type="date"
            value={filters.end_date}
            min={filters.start_date || undefined}
            onChange={(event) =>
              updateFilter("end_date", event.target.value)
            }
          />
        </div>

        {activeReport === "loans" && (
          <div className="reports-filter-field">
            <label htmlFor="report-status">Status</label>

            <select
              id="report-status"
              value={filters.status}
              onChange={(event) =>
                updateFilter("status", event.target.value)
              }
            >
              <option value="">Semua Status</option>
              <option value="pending">Menunggu</option>
              <option value="approved">Disetujui</option>
              <option value="borrowed">Dipinjam</option>
              <option value="returned">Dikembalikan</option>
              <option value="rejected">Ditolak</option>
            </select>
          </div>
        )}

        {activeReport === "returns" && (
          <div className="reports-filter-field">
            <label htmlFor="report-condition">
              Kondisi Buku
            </label>

            <select
              id="report-condition"
              value={filters.return_condition}
              onChange={(event) =>
                updateFilter(
                  "return_condition",
                  event.target.value
                )
              }
            >
              <option value="">Semua Kondisi</option>
              <option value="good">Baik</option>
              <option value="damaged">Rusak</option>
              <option value="lost">Hilang</option>
            </select>
          </div>
        )}

        {activeReport !== "summary" && (
          <div className="reports-filter-field reports-search-field">
            <label htmlFor="report-search">Pencarian</label>

            <div className="reports-search-input">
              <Search size={17} />

              <input
                id="report-search"
                type="text"
                placeholder="Nama anggota, kode, atau buku..."
                value={filters.search}
                onChange={(event) =>
                  updateFilter("search", event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    handleApplyFilter();
                  }
                }}
              />
            </div>
          </div>
        )}

        <div className="reports-filter-actions">
          <button
            type="button"
            className="reports-apply-button"
            onClick={handleApplyFilter}
          >
            <Filter size={16} />
            Terapkan
          </button>

          <button
            type="button"
            className="reports-reset-button"
            onClick={handleResetFilter}
          >
            Reset
          </button>
        </div>
      </div>

      {/* PESAN ERROR */}
      {error && (
        <div className="reports-error" role="alert">
          {error}

          <button
            type="button"
            onClick={() =>
              setReloadKey((previous) => previous + 1)
            }
          >
            Coba lagi
          </button>
        </div>
      )}

      {/* RINGKASAN */}
      {activeReport === "summary" && (
        <div className="reports-summary-grid">
          {summaryCards.map((card) => {
            const Icon = card.icon;

            return (
              <article
                className="reports-summary-card"
                key={card.label}
              >
                <div className="reports-summary-icon">
                  <Icon size={21} />
                </div>

                <div>
                  <span>{card.label}</span>

                  <strong>
                    {loading ? "..." : formatNumber(card.value)}
                  </strong>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* TABEL LAPORAN */}
      {activeReport !== "summary" && (
        <>
          <div className="reports-table-container">
            {loading ? (
              <div className="reports-empty">
                Memuat data laporan...
              </div>
            ) : rows.length === 0 ? (
              <div className="reports-empty">
                <FileText size={36} />

                <h3>Data laporan tidak ditemukan</h3>

                <p>
                  Belum ada data yang sesuai dengan filter yang dipilih.
                </p>
              </div>
            ) : (
              <div className="reports-table-scroll">
                <table className="reports-table">
                  <thead>
                    {activeReport === "loans" && (
                      <tr>
                        <th>Kode Peminjaman</th>
                        <th>Anggota</th>
                        <th>Buku</th>
                        <th>Jumlah</th>
                        <th>Tanggal Pengajuan</th>
                        <th>Jatuh Tempo</th>
                        <th>Status</th>
                      </tr>
                    )}

                    {activeReport === "returns" && (
                      <tr>
                        <th>Tanggal Pengembalian</th>
                        <th>Kode Peminjaman</th>
                        <th>Anggota</th>
                        <th>Buku</th>
                        <th>Jumlah</th>
                        <th>Kondisi</th>
                        <th>Diproses Oleh</th>
                      </tr>
                    )}

                    {activeReport === "overdue" && (
                      <tr>
                        <th>Kode Peminjaman</th>
                        <th>Anggota</th>
                        <th>Buku Belum Kembali</th>
                        <th>Tanggal Pinjam</th>
                        <th>Jatuh Tempo</th>
                        <th>Keterlambatan</th>
                      </tr>
                    )}
                  </thead>

                  <tbody>
                    {activeReport === "loans" &&
                      rows.map((loan) => (
                        <tr key={loan.id}>
                          <td>
                            <strong>{loan.loan_code}</strong>
                          </td>

                          <td>
                            <strong>{loan.member_name}</strong>
                            <small>{loan.student_number || "-"}</small>
                          </td>

                          <td>
                            {loan.items
                              ?.map((item) => item.title)
                              .join(", ") || "-"}
                          </td>

                          <td>
                            {formatNumber(loan.total_book_copies)}
                          </td>

                          <td>{formatDate(loan.created_at)}</td>
                          <td>{formatDate(loan.due_date)}</td>
                          <td>{renderStatus(loan.status)}</td>
                        </tr>
                      ))}

                    {activeReport === "returns" &&
                      rows.map((item) => (
                        <tr key={item.id}>
                          <td>{formatDateTime(item.returned_at)}</td>

                          <td>
                            <strong>{item.loan_code}</strong>
                          </td>

                          <td>
                            <strong>{item.member_name}</strong>
                            <small>{item.student_number || "-"}</small>
                          </td>

                          <td>{item.book_title}</td>

                          <td>
                            {formatNumber(item.returned_quantity)}
                          </td>

                          <td>
                            {renderCondition(item.return_condition)}
                          </td>

                          <td>{item.processed_by_name || "-"}</td>
                        </tr>
                      ))}

                    {activeReport === "overdue" &&
                      rows.map((loan) => (
                        <tr key={loan.id}>
                          <td>
                            <strong>{loan.loan_code}</strong>
                          </td>

                          <td>
                            <strong>{loan.member_name}</strong>
                            <small>{loan.student_number || "-"}</small>
                          </td>

                          <td>
                            {loan.items
                              ?.map(
                                (item) =>
                                  `${item.title} (${item.remaining_quantity})`
                              )
                              .join(", ") || "-"}
                          </td>

                          <td>{formatDate(loan.loan_date)}</td>
                          <td>{formatDate(loan.due_date)}</td>

                          <td>
                            <span className="report-overdue-badge">
                              {formatNumber(loan.days_overdue)} hari
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* PAGINATION */}
          {!loading && rows.length > 0 && (
            <div className="reports-pagination">
              <span>
                Total {formatNumber(pagination.total)} data
              </span>

              <div className="reports-pagination-controls">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() =>
                    handlePageChange(pagination.page - 1)
                  }
                >
                  <ChevronLeft size={17} />
                </button>

                <span>
                  Halaman {pagination.page} dari{" "}
                  {pagination.total_pages}
                </span>

                <button
                  type="button"
                  disabled={
                    pagination.page >= pagination.total_pages
                  }
                  onClick={() =>
                    handlePageChange(pagination.page + 1)
                  }
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <div className="reports-footer-note">
        <FileText size={16} />
        Data laporan diambil langsung dari sistem perpustakaan Bookly.
      </div>
    </section>
  );
}

export default Reports;

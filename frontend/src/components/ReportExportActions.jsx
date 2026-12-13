
import { useState } from "react";
import { FileSpreadsheet, FileDown } from "lucide-react";

import api from "../services/api";
import { getErrorMessage } from "../utils/errors";

const REPORT_CONFIG = {
  summary: {
    endpoint: "/reports/summary",
    title: "Ringkasan Perpustakaan",
    sheetName: "Ringkasan",
    filename: "ringkasan",
  },
  loans: {
    endpoint: "/reports/loans",
    title: "Laporan Peminjaman",
    sheetName: "Peminjaman",
    filename: "peminjaman",
  },
  returns: {
    endpoint: "/reports/returns",
    title: "Laporan Pengembalian",
    sheetName: "Pengembalian",
    filename: "pengembalian",
  },
  overdue: {
    endpoint: "/reports/overdue",
    title: "Laporan Keterlambatan",
    sheetName: "Keterlambatan",
    filename: "keterlambatan",
  },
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

const SUMMARY_LABELS = {
  total_loans: "Total Peminjaman",
  pending_loans: "Menunggu Persetujuan",
  approved_loans: "Disetujui",
  borrowed_loans: "Sedang Dipinjam",
  returned_loans: "Sudah Dikembalikan",
  rejected_loans: "Ditolak",
  total_requested_books: "Total Buku Diajukan",
  total_return_transactions: "Transaksi Pengembalian",
  total_returned_books: "Buku Dikembalikan",
  overdue_loans: "Peminjaman Terlambat",
};

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatQuantity = (value) => Number(value || 0);

const getDateStamp = () => {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// ==========================================
// MENGAMBIL FILTER YANG SEDANG DIGUNAKAN
// ==========================================
const buildParams = (filters = {}) => {
  const params = {};

  if (filters.start_date) {
    params.start_date = filters.start_date;
  }

  if (filters.end_date) {
    params.end_date = filters.end_date;
  }

  if (filters.search?.trim()) {
    params.search = filters.search.trim();
  }

  if (filters.status) {
    params.status = filters.status;
  }

  if (filters.return_condition) {
    params.return_condition = filters.return_condition;
  }

  return params;
};

// ==========================================
// MENGAMBIL SELURUH DATA DENGAN PAGINATION
// ==========================================
const fetchAllReportRows = async (reportType, filters) => {
  const config = REPORT_CONFIG[reportType];

  if (!config || reportType === "summary") {
    return [];
  }

  const baseParams = buildParams(filters);
  const limit = 100;

  const firstResponse = await api.get(config.endpoint, {
    params: {
      ...baseParams,
      page: 1,
      limit,
    },
  });

  const firstData = firstResponse.data?.data ?? {};
  const allRows = Array.isArray(firstData.items)
    ? [...firstData.items]
    : [];

  const totalPages = Math.max(
    1,
    Number(firstData.pagination?.total_pages || 1)
  );

  for (let page = 2; page <= totalPages; page += 1) {
    const response = await api.get(config.endpoint, {
      params: {
        ...baseParams,
        page,
        limit,
      },
    });

    const rows = response.data?.data?.items;

    if (Array.isArray(rows)) {
      allRows.push(...rows);
    }
  }

  return allRows;
};

// ==========================================
// MENYIAPKAN DATA RINGKASAN
// ==========================================
const buildSummaryTable = (summary = {}) => {
  const headers = ["Indikator", "Jumlah"];

  const rows = Object.entries(SUMMARY_LABELS).map(
    ([key, label]) => [
      label,
      formatQuantity(summary[key]),
    ]
  );

  return { headers, rows };
};

// ==========================================
// MENYIAPKAN DATA PEMINJAMAN
// ==========================================
const buildLoanTable = (items) => {
  const headers = [
    "Kode Peminjaman",
    "Nama Anggota",
    "Email",
    "NIS",
    "Kelas",
    "Daftar Buku",
    "Jumlah Buku",
    "Tanggal Pengajuan",
    "Tanggal Pinjam",
    "Jatuh Tempo",
    "Status",
    "Diproses Oleh",
  ];

  const rows = items.map((loan) => [
    loan.loan_code || "-",
    loan.member_name || "-",
    loan.member_email || "-",
    loan.student_number || "-",
    loan.class_name || "-",
    loan.items?.map((item) =>
      `${item.title} (${item.quantity})`
    ).join(", ") || "-",
    formatQuantity(loan.total_book_copies),
    formatDateTime(loan.created_at),
    formatDate(loan.loan_date),
    formatDate(loan.due_date),
    STATUS_LABELS[loan.status] || loan.status || "-",
    loan.processed_by_name || "-",
  ]);

  return { headers, rows };
};

// ==========================================
// MENYIAPKAN DATA PENGEMBALIAN
// ==========================================
const buildReturnTable = (items) => {
  const headers = [
    "Kode Peminjaman",
    "Nama Anggota",
    "Email",
    "NIS",
    "Kelas",
    "Judul Buku",
    "Penulis",
    "Jumlah Dipinjam",
    "Jumlah Dikembalikan",
    "Kondisi Buku",
    "Diproses Oleh",
    "Tanggal Pengembalian",
    "Tanggal Jatuh Tempo",
  ];

  const rows = items.map((item) => [
    item.loan_code || "-",
    item.member_name || "-",
    item.member_email || "-",
    item.student_number || "-",
    item.class_name || "-",
    item.book_title || "-",
    item.author || "-",
    formatQuantity(item.borrowed_quantity),
    formatQuantity(item.returned_quantity),
    CONDITION_LABELS[item.return_condition] ||
      item.return_condition ||
      "-",
    item.processed_by_name || "-",
    formatDateTime(item.returned_at),
    formatDate(item.due_date),
  ]);

  return { headers, rows };
};

// ==========================================
// MENYIAPKAN DATA KETERLAMBATAN
// ==========================================
const buildOverdueTable = (items) => {
  const headers = [
    "Kode Peminjaman",
    "Nama Anggota",
    "Email",
    "NIS",
    "Kelas",
    "Buku Belum Kembali",
    "Tanggal Pinjam",
    "Tanggal Jatuh Tempo",
    "Jumlah Hari Terlambat",
  ];

  const rows = items.map((loan) => [
    loan.loan_code || "-",
    loan.member_name || "-",
    loan.member_email || "-",
    loan.student_number || "-",
    loan.class_name || "-",
    loan.items?.map((item) =>
      `${item.title} (sisa ${item.remaining_quantity})`
    ).join(", ") || "-",
    formatDate(loan.loan_date),
    formatDate(loan.due_date),
    formatQuantity(loan.days_overdue),
  ]);

  return { headers, rows };
};

// ==========================================
// MENENTUKAN TABEL SESUAI JENIS LAPORAN
// ==========================================
const buildReportTable = (reportType, items, summary) => {
  if (reportType === "summary") {
    return buildSummaryTable(summary);
  }

  if (reportType === "loans") {
    return buildLoanTable(items);
  }

  if (reportType === "returns") {
    return buildReturnTable(items);
  }

  if (reportType === "overdue") {
    return buildOverdueTable(items);
  }

  throw new Error("Jenis laporan tidak dikenali.");
};

// ==========================================
// MEMBUAT FILE EXCEL
// Library XLSX dimuat hanya ketika ekspor Excel
// ==========================================
const exportExcel = async (config, table, filename) => {
  const XLSX = await import("xlsx");

  const worksheet = XLSX.utils.aoa_to_sheet([
    table.headers,
    ...table.rows,
  ]);

  worksheet["!cols"] = table.headers.map((header, index) => {
    const maxLength = Math.max(
      header.length,
      ...table.rows.slice(0, 100).map((row) =>
        String(row[index] ?? "").length
      )
    );

    return {
      wch: Math.min(Math.max(maxLength + 2, 12), 40),
    };
  });

  if (worksheet["!ref"]) {
    worksheet["!autofilter"] = {
      ref: worksheet["!ref"],
    };
  }

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    config.sheetName
  );

  XLSX.writeFile(workbook, filename, {
    compression: true,
  });
};

// ==========================================
// MEMBUAT FILE PDF
// Library PDF dimuat hanya ketika ekspor PDF
// ==========================================
const exportPdf = async (config, table, filename, filters) => {
  const [{ jsPDF }, { autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("BOOKLY - SMA BABUSSALAM", 14, 16);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(config.title, 14, 24);

  doc.setFontSize(9);

  const periodText =
    filters.start_date || filters.end_date
      ? `Periode: ${filters.start_date || "Awal"} sampai ${filters.end_date || "Sekarang"}`
      : "Periode: Seluruh data";

  doc.text(periodText, 14, 31);
  doc.text(`Tanggal cetak: ${formatDate(new Date())}`, 14, 37);

  autoTable(doc, {
    startY: 43,
    head: [table.headers],
    body: table.rows,
    theme: "grid",
    margin: {
      left: 10,
      right: 10,
      bottom: 15,
    },
    styles: {
      font: "helvetica",
      fontSize: 7,
      cellPadding: 2,
      overflow: "linebreak",
      valign: "middle",
    },
    headStyles: {
      fillColor: [22, 101, 52],
      textColor: 255,
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [245, 248, 246],
    },
    didDrawPage: () => {
      const pageNumber = doc.internal.getCurrentPageInfo().pageNumber;
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      doc.setFontSize(8);
      doc.setTextColor(120);

      doc.text(
        `Bookly - Halaman ${pageNumber}`,
        pageWidth - 14,
        pageHeight - 7,
        { align: "right" }
      );
    },
  });

  doc.save(filename);
};

// ==========================================
// KOMPONEN TOMBOL EKSPOR
// ==========================================
function ReportExportActions({
  reportType,
  filters = {},
  summary = null,
  disabled = false,
}) {
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const config = REPORT_CONFIG[reportType];

  const handleExport = async (format) => {
    if (!config || exporting) return;

    try {
      setExporting(true);
      setError("");

      let items = [];
      let currentSummary = summary;

      if (reportType === "summary") {
        if (!currentSummary) {
          const response = await api.get(config.endpoint, {
            params: buildParams(filters),
          });

          currentSummary = response.data?.data ?? {};
        }
      } else {
        items = await fetchAllReportRows(reportType, filters);
      }

      const table = buildReportTable(
        reportType,
        items,
        currentSummary
      );

      const filename =
        `bookly-laporan-${config.filename}-${getDateStamp()}.${format}`;

      if (format === "xlsx") {
        await exportExcel(config, table, filename);
      } else if (format === "pdf") {
        await exportPdf(config, table, filename, filters);
      }
    } catch (err) {
      setError(
        getErrorMessage(err, "Gagal membuat file laporan.")
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="reports-export-wrapper">
      <div className="reports-export-actions">
        <button
          type="button"
          className="reports-excel-button"
          disabled={disabled || exporting}
          onClick={() => handleExport("xlsx")}
        >
          <FileSpreadsheet size={17} />
          Excel
        </button>

        <button
          type="button"
          className="reports-pdf-button"
          disabled={disabled || exporting}
          onClick={() => handleExport("pdf")}
        >
          <FileDown size={17} />
          PDF
        </button>
      </div>

      {exporting && (
        <span className="reports-export-message">
          Sedang menyiapkan file laporan...
        </span>
      )}

      {error && (
        <span className="reports-export-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

export default ReportExportActions;

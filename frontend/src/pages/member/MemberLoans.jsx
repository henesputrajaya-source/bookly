
import { useEffect, useState } from "react";
import {
  BookOpen,
  RefreshCw,
  AlertCircle,
  History,
  Clock,
} from "lucide-react";

import api from "../../services/api";
import { getErrorMessage } from "../../utils/errors";

function MemberLoans() {
  const [loans, setLoans] = useState([]);
  const [loadingLoans, setLoadingLoans] = useState(true);
  const [loanError, setLoanError] = useState("");

  const fetchLoans = async () => {
    try {
      setLoadingLoans(true);
      setLoanError("");

      const response = await api.get("/loans/my");
      const data = response.data?.data;

      if (Array.isArray(data?.loans)) {
        setLoans(data.loans);
      } else if (Array.isArray(data)) {
        setLoans(data);
      } else {
        throw new Error("Format data peminjaman tidak sesuai.");
      }
    } catch (error) {
      setLoanError(
        getErrorMessage(
          error,
          "Gagal mengambil riwayat peminjaman."
        )
      );
    } finally {
      setLoadingLoans(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  // Menghindari perubahan tanggal akibat perbedaan zona waktu
  const parseDate = (date) => {
    if (!date) return null;

    const dateString = String(date);

    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      const [year, month, day] = dateString
        .split("-")
        .map(Number);

      return new Date(year, month - 1, day);
    }

    const parsedDate = new Date(dateString);

    return Number.isNaN(parsedDate.getTime())
      ? null
      : parsedDate;
  };

  const formatDate = (date) => {
    const parsedDate = parseDate(date);

    if (!parsedDate) return "Belum ditentukan";

    return parsedDate.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const getStatusLabel = (status) => {
    const statuses = {
      pending: "Menunggu Persetujuan",
      approved: "Disetujui",
      rejected: "Ditolak",
      borrowed: "Sedang Dipinjam",
      returned: "Sudah Dikembalikan",
    };

    return statuses[status] || status || "Tidak diketahui";
  };

  const getTotalQuantity = (items) => {
    if (!Array.isArray(items)) return 0;

    return items.reduce(
      (total, item) => total + Number(item.quantity || 0),
      0
    );
  };

  const getOverdueDays = (dueDate) => {
    const parsedDueDate = parseDate(dueDate);

    if (!parsedDueDate) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    parsedDueDate.setHours(0, 0, 0, 0);

    const difference = today - parsedDueDate;

    return difference > 0
      ? Math.floor(difference / 86400000)
      : 0;
  };

  const isOverdue = (loan) => {
    return (
      loan.status === "borrowed" &&
      getOverdueDays(loan.due_date) > 0
    );
  };

  return (
    <main className="member-content">
      <section className="member-section" id="peminjaman">
        <div className="member-section-heading member-loan-heading">
          <div>
            <span className="member-eyebrow">
              RIWAYAT TRANSAKSI
            </span>

            <h2>Peminjaman Saya</h2>

            <p>
              Pantau status dan riwayat buku yang kamu pinjam.
            </p>
          </div>

          <button
            type="button"
            className="member-retry-button"
            onClick={fetchLoans}
            disabled={loadingLoans}
          >
            <RefreshCw size={16} />
            Muat Ulang
          </button>
        </div>

        {loadingLoans && (
          <div className="member-empty">
            <RefreshCw
              size={32}
              className="member-loading-icon"
            />
            <h3>Memuat riwayat peminjaman...</h3>
          </div>
        )}

        {!loadingLoans && loanError && (
          <div className="member-empty">
            <AlertCircle size={35} />
            <h3>Riwayat belum dapat dimuat</h3>
            <p>{loanError}</p>

            <button
              className="member-retry-button"
              type="button"
              onClick={fetchLoans}
            >
              Coba Lagi
            </button>
          </div>
        )}

        {!loadingLoans &&
          !loanError &&
          loans.length === 0 && (
            <div className="member-empty">
              <History size={35} />
              <h3>Belum ada riwayat peminjaman</h3>
              <p>
                Pengajuan peminjaman buku akan muncul di bagian ini.
              </p>
            </div>
          )}

        {!loadingLoans &&
          !loanError &&
          loans.length > 0 && (
            <div className="member-loan-list">
              {loans.map((loan) => {
                const overdue = isOverdue(loan);
                const overdueDays = getOverdueDays(
                  loan.due_date
                );

                const items = Array.isArray(loan.items)
                  ? loan.items
                  : [];

                return (
                  <article
                    className="member-loan-card"
                    key={loan.id}
                  >
                    <div className="member-loan-top">
                      <div>
                        <span className="member-loan-code">
                          Kode: {loan.loan_code}
                        </span>

                        <h3>
                          {getTotalQuantity(items)} eksemplar buku
                        </h3>

                        <small>
                          {items.length} jenis buku
                        </small>
                      </div>

                      <span
                        className={`member-loan-status status-${loan.status}`}
                      >
                        {getStatusLabel(loan.status)}
                      </span>
                    </div>

                    <div className="member-loan-dates">
                      <div>
                        <span>Tanggal pinjam</span>
                        <strong>
                          {formatDate(loan.loan_date)}
                        </strong>
                      </div>

                      <div>
                        <span>Jatuh tempo</span>
                        <strong>
                          {formatDate(loan.due_date)}
                        </strong>
                      </div>
                    </div>

                    {overdue && (
                      <div className="member-loan-overdue">
                        <Clock size={16} />
                        <span>
                          Terlambat {overdueDays} hari.
                          Segera kembalikan buku ke perpustakaan.
                        </span>
                      </div>
                    )}

                    <div className="member-loan-books">
                      <strong>Daftar buku</strong>

                      {items.map((item) => (
                        <div
                          className="member-loan-book-item"
                          key={item.id}
                        >
                          <div>
                            <BookOpen size={17} />
                            <span>{item.title}</span>
                          </div>

                          <small>
                            {Number(item.returned_quantity || 0)}
                            {" / "}
                            {Number(item.quantity || 0)}
                            {" kembali"}
                          </small>
                        </div>
                      ))}
                    </div>

                    {loan.notes && (
                      <p className="member-loan-notes">
                        Catatan: {loan.notes}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
      </section>
    </main>
  );
}

export default MemberLoans;

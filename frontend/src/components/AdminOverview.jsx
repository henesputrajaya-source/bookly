import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Users,
  ArrowLeftRight,
  TriangleAlert,
  Inbox,
  Undo2,
  ArrowRight,
} from "lucide-react";
import api from "../services/api";
import TodaySchedule from "./TodaySchedule";
import { getErrorMessage } from "../utils/errors";
import { daysFromToday, formatDate } from "../utils/format";

const number = (value) => Number(value ?? 0).toLocaleString("id-ID");

// Urutan prioritas baris "perlu tindakan"
const rank = (loan) => {
  if (loan.status === "pending") return 0;
  if (loan.status === "approved") return 1;
  if (loan.status === "borrowed") {
    const left = daysFromToday(loan.due_date);
    return left !== null && left < 0 ? 2 : 3;
  }
  return 9;
};

function StatusBadge({ loan }) {
  if (loan.status === "pending") {
    return <span className="ov-badge ov-badge-warning">Menunggu Persetujuan</span>;
  }

  if (loan.status === "approved") {
    return <span className="ov-badge ov-badge-info">Siap Diserahkan</span>;
  }

  const left = daysFromToday(loan.due_date);

  if (left !== null && left < 0) {
    return (
      <span className="ov-badge ov-badge-danger">
        Terlambat {Math.abs(left)} Hari
      </span>
    );
  }

  return <span className="ov-badge ov-badge-info">Dipinjam (Aktif)</span>;
}

function AdminOverview({
  user,
  loans,
  loadingLoans,
  processingId,
  onProcess,
  onOpenLoan,
  onGoTo,
}) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  // Muat ulang statistik setiap kali data peminjaman berubah
  useEffect(() => {
    let active = true;

    api
      .get("/dashboard/admin")
      .then((response) => {
        if (!active) return;
        setStats(response.data?.data?.statistics ?? null);
        setError("");
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, "Statistik belum dapat dimuat."));
      });

    return () => {
      active = false;
    };
  }, [loans]);

  const actionable = useMemo(
    () =>
      loans
        .filter((loan) => rank(loan) < 9)
        .sort((a, b) => {
          const byRank = rank(a) - rank(b);
          if (byRank !== 0) return byRank;

          if (a.status === "borrowed") {
            return new Date(a.due_date) - new Date(b.due_date);
          }

          return new Date(b.created_at) - new Date(a.created_at);
        })
        .slice(0, 5),
    [loans]
  );

  const totalCopies = Number(stats?.total_book_copies ?? 0);
  const availableCopies = Number(stats?.available_book_copies ?? 0);
  const unavailableCopies = Math.max(totalCopies - availableCopies, 0);
  const availablePercent = totalCopies
    ? Math.round((availableCopies / totalCopies) * 100)
    : 0;

  const value = (key) => (stats ? number(stats[key]) : "—");

  const firstName = user?.full_name?.split(" ")[0] ?? "";

  return (
    <div className="ov-page">
      <section className="ov-heading">
        <div>
          <h1>Dashboard Pengelola Perpustakaan SMA Babussalam</h1>
          <p>
            Selamat bertugas{firstName ? `, ${firstName}` : ""}! Kelola koleksi,
            keanggotaan, dan transaksi peminjaman perpustakaan.
          </p>
        </div>

        <div className="ov-heading-actions">
          <button
            type="button"
            className="ov-btn ov-btn-green"
            onClick={() => onGoTo("loans", "pending")}
          >
            <Inbox size={16} /> Tinjau Pengajuan
          </button>

          <button
            type="button"
            className="ov-btn ov-btn-navy"
            onClick={() => onGoTo("loans", "borrowed")}
          >
            <Undo2 size={16} /> Catat Pengembalian
          </button>
        </div>
      </section>

      {error && <div className="ov-banner-error">{error}</div>}

      <section className="ov-stats ov-stats-5">
        <article className="ov-stat">
          <div className="ov-stat-text">
            <span>Total Koleksi Buku</span>
            <strong>{value("total_book_titles")} Judul</strong>
            <small>
              {value("total_book_copies")} eksemplar · {value("total_categories")} kategori
            </small>
          </div>
          <div className="ov-stat-icon"><BookOpen size={22} /></div>
        </article>

        <article className="ov-stat">
          <div className="ov-stat-text">
            <span>Anggota Terdaftar</span>
            <strong>{value("total_members")} Anggota</strong>
            <small>Berstatus aktif</small>
          </div>
          <div className="ov-stat-icon"><Users size={22} /></div>
        </article>

        <article className="ov-stat">
          <div className="ov-stat-text">
            <span>Peminjaman Aktif</span>
            <strong>{value("active_loans")} Transaksi</strong>
            <small>Sedang dipinjam saat ini</small>
          </div>
          <div className="ov-stat-icon"><ArrowLeftRight size={22} /></div>
        </article>

        <article className="ov-stat">
          <div className="ov-stat-text">
            <span>Terlambat Kembali</span>
            <strong>{value("overdue_loans")} Transaksi</strong>
            {Number(stats?.overdue_loans) > 0 ? (
              <small>
                <span className="ov-badge ov-badge-danger">
                  {value("overdue_loans")} terlambat
                </span>{" "}
                Perlu tindakan
              </small>
            ) : (
              <small>
                <span className="ov-badge ov-badge-success">Aman</span> Tidak ada keterlambatan
              </small>
            )}
          </div>
          <div className="ov-stat-icon ov-stat-icon-danger">
            <TriangleAlert size={22} />
          </div>
        </article>

        <article className="ov-stat">
          <div className="ov-stat-text">
            <span>Permintaan Pinjam</span>
            <strong>{value("pending_loans")} Pengajuan</strong>
            <small>
              <span className="ov-badge ov-badge-warning">Menunggu Persetujuan</span>
            </small>
          </div>
          <div className="ov-stat-icon"><Inbox size={22} /></div>
        </article>
      </section>

      <section className="ov-columns">
        <article className="ov-card">
          <h2 className="ov-card-title">Jadwal Petugas Hari Ini</h2>
          <TodaySchedule />
        </article>

        <article className="ov-card">
          <div className="ov-card-head">
            <h2 className="ov-card-title">
              Pengajuan &amp; Transaksi Terbaru (Perlu Tindakan)
            </h2>

            <button
              type="button"
              className="ov-link"
              onClick={() => onGoTo("loans", "all")}
            >
              Lihat semua <ArrowRight size={15} />
            </button>
          </div>

          {loadingLoans && loans.length === 0 ? (
            <div className="ov-state">Memuat transaksi...</div>
          ) : actionable.length === 0 ? (
            <div className="ov-state">
              Tidak ada transaksi yang perlu ditindaklanjuti.
            </div>
          ) : (
            <div className="ov-table-wrap">
              <table className="ov-table">
                <thead>
                  <tr>
                    <th>Anggota</th>
                    <th>Buku</th>
                    <th className="ov-hide-sm">Tanggal</th>
                    <th>Status</th>
                    <th aria-label="Aksi" />
                  </tr>
                </thead>

                <tbody>
                  {actionable.map((loan) => {
                    const first = loan.items?.[0];
                    const extra = (loan.items?.length ?? 0) - 1;
                    const busy = processingId === loan.id;

                    return (
                      <tr key={loan.id}>
                        <td>
                          <strong>{loan.member_name}</strong>
                          <small>{loan.loan_code}</small>
                        </td>

                        <td>
                          <span className="ov-clip">{first?.title ?? "-"}</span>
                          {extra > 0 && <small>+{extra} buku lainnya</small>}
                        </td>

                        <td className="ov-hide-sm">
                          {loan.status === "borrowed"
                            ? formatDate(loan.due_date)
                            : formatDate(loan.created_at)}
                          <small>
                            {loan.status === "borrowed" ? "Jatuh tempo" : "Diajukan"}
                          </small>
                        </td>

                        <td>
                          <StatusBadge loan={loan} />
                        </td>

                        <td className="ov-actions">
                          {loan.status === "pending" ? (
                            <>
                              <button
                                type="button"
                                className="ov-mini ov-mini-ok"
                                disabled={busy}
                                onClick={() => onProcess(loan.id, "approve")}
                              >
                                Setujui
                              </button>
                              <button
                                type="button"
                                className="ov-mini ov-mini-no"
                                disabled={busy}
                                onClick={() => onProcess(loan.id, "reject")}
                              >
                                Tolak
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="ov-mini"
                              onClick={() => onOpenLoan(loan)}
                            >
                              {loan.status === "approved" ? "Serahkan" : "Catat Kembali"}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </article>
      </section>

      <section className="ov-card ov-inventory">
        <div className="ov-card-head">
          <h2 className="ov-card-title">Status Inventaris &amp; Ketersediaan</h2>

          <div className="ov-inventory-links">
            <button type="button" className="ov-link" onClick={() => onGoTo("books")}>
              Kelola Buku <ArrowRight size={15} />
            </button>
            <button type="button" className="ov-link" onClick={() => onGoTo("categories")}>
              Kelola Kategori <ArrowRight size={15} />
            </button>
          </div>
        </div>

        <div className="ov-legend">
          <span>
            <i className="ov-dot ov-dot-green" />
            Buku tersedia: {availablePercent}% ({number(availableCopies)} eks)
          </span>
          <span>
            <i className="ov-dot ov-dot-blue" />
            Dipinjam / tidak tersedia: {totalCopies ? 100 - availablePercent : 0}% (
            {number(unavailableCopies)} eks)
          </span>
        </div>

        <div
          className="ov-bar"
          role="img"
          aria-label={`${availablePercent}% eksemplar buku tersedia`}
        >
          <span className="ov-bar-green" style={{ width: `${availablePercent}%` }} />
          <span
            className="ov-bar-blue"
            style={{ width: `${totalCopies ? 100 - availablePercent : 0}%` }}
          />
        </div>
      </section>
    </div>
  );
}

export default AdminOverview;

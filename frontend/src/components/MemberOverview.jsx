import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CalendarClock,
  Layers,
  ShieldCheck,
  ArrowRight,
  Plus,
} from "lucide-react";
import api from "../services/api";
import TodaySchedule from "./TodaySchedule";
import { daysFromToday, formatDate } from "../utils/format";
import { useNavigate } from "react-router-dom";

const remaining = (item) =>
  Math.max(Number(item.quantity || 0) - Number(item.returned_quantity || 0), 0);

const dayLabel = (days) => {
  if (days === null) return "-";
  if (days < 0) return `Terlambat ${Math.abs(days)} hari`;
  if (days === 0) return "Hari ini";
  return `${days} hari`;
};

function MemberOverview({
  user,
  loans,
  loadingLoans,
  books,
  loadingBooks,
  onRequest,
}) {
  const [announcement, setAnnouncement] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    api
      .get("/announcements")
      .then((response) => {
        if (active) setAnnouncement(response.data?.data?.[0] ?? null);
      })
      .catch(() => { });

    return () => {
      active = false;
    };
  }, []);

  const borrowedLoans = useMemo(
    () => loans.filter((loan) => loan.status === "borrowed"),
    [loans]
  );

  // Satu baris per judul yang belum dikembalikan
  const borrowedRows = useMemo(
    () =>
      borrowedLoans
        .flatMap((loan) =>
          (loan.items ?? [])
            .filter((item) => remaining(item) > 0)
            .map((item) => ({
              key: `${loan.id}-${item.id}`,
              title: item.title,
              author: item.author,
              quantity: remaining(item),
              loan_date: loan.loan_date,
              due_date: loan.due_date,
            }))
        )
        .sort((a, b) => new Date(a.due_date) - new Date(b.due_date)),
    [borrowedLoans]
  );

  const borrowedCount = borrowedRows.reduce((sum, row) => sum + row.quantity, 0);
  const nearest = borrowedRows[0] ?? null;
  const nearestDays = nearest ? daysFromToday(nearest.due_date) : null;

  const overdueCount = borrowedLoans.filter((loan) => {
    const days = daysFromToday(loan.due_date);
    return days !== null && days < 0;
  }).length;

  const returnedCount = loans.filter((loan) => loan.status === "returned").length;

  const recommended = useMemo(
    () => books.filter((book) => Number(book.available_stock) > 0).slice(0, 4),
    [books]
  );

  const detail = [
    user?.student_number && `NISN: ${user.student_number}`,
    user?.class_name && `Kelas ${user.class_name}`,
  ]
    .filter(Boolean)
    .join(" • ");

  const dueTone =
    nearestDays === null ? "muted" : nearestDays < 0 ? "danger" : nearestDays <= 3 ? "warning" : "success";

  const placeholder = loadingLoans ? "…" : null;

  return (
    <div className="ov-page" id="dashboard">
      <section className="ov-banner">
        <div className="ov-banner-text">
          <h1>Selamat Datang di Perpustakaan SMA Babussalam</h1>
          <p>
            Assalamu&rsquo;alaikum, <strong>{user?.full_name ?? "Anggota"}</strong>
            {detail && ` (${detail})`} • Status: Anggota Aktif
          </p>
          <p>Mari budayakan membaca dan tertib mengembalikan buku tepat waktu.</p>
        </div>
      </section>

      <section className="ov-stats ov-stats-4">
        <article className="ov-stat">
          <div className="ov-stat-text">
            <span>Buku Sedang Dipinjam</span>
            <strong>{placeholder ?? `${borrowedCount} Buku`}</strong>
            <small>
              <span className="ov-badge ov-badge-muted">
                {borrowedLoans.length} transaksi aktif
              </span>
            </small>
          </div>
          <div className="ov-stat-icon"><BookOpen size={22} /></div>
        </article>

        <article className="ov-stat">
          <div className="ov-stat-text">
            <span>Batas Pengembalian Terdekat</span>
            <strong>
              {placeholder ?? (nearest ? formatDate(nearest.due_date) : "—")}
            </strong>
            <small>
              <span className={`ov-badge ov-badge-${dueTone}`}>
                {nearest ? dayLabel(nearestDays) : "Tidak ada pinjaman"}
              </span>
            </small>
          </div>
          <div className="ov-stat-icon"><CalendarClock size={22} /></div>
        </article>

        <article className="ov-stat">
          <div className="ov-stat-text">
            <span>Total Riwayat Pinjam</span>
            <strong>{placeholder ?? `${loans.length} Transaksi`}</strong>
            <small>
              <span className="ov-badge ov-badge-success">{returnedCount} selesai</span>
            </small>
          </div>
          <div className="ov-stat-icon"><Layers size={22} /></div>
        </article>

        <article className="ov-stat">
          <div className="ov-stat-text">
            <span>Status Keterlambatan</span>
            <strong>{placeholder ?? `${overdueCount} Transaksi`}</strong>
            <small>
              {overdueCount > 0 ? (
                <span className="ov-badge ov-badge-danger">Segera kembalikan</span>
              ) : (
                <span className="ov-badge ov-badge-success">Tepat waktu</span>
              )}
            </small>
          </div>
          <div className="ov-stat-icon"><ShieldCheck size={22} /></div>
        </article>
      </section>

      <section className="ov-card" id="jadwal">
        <h2 className="ov-card-title">Jadwal Petugas &amp; Informasi Pelayanan</h2>
        <TodaySchedule announcement={announcement} />
      </section>

      <section className="ov-columns ov-columns-member">
        <article className="ov-card" id="dipinjam">
          <div className="ov-card-head">
            <h2 className="ov-card-title">Buku yang Sedang Anda Pinjam</h2>
            <button
              type="button"
              className="ov-link"
              onClick={() => navigate("/anggota/peminjaman")}
            >
              Riwayat lengkap <ArrowRight size={15} />
            </button>
          </div>

          {loadingLoans ? (
            <div className="ov-state">Memuat data peminjaman...</div>
          ) : borrowedRows.length === 0 ? (
            <div className="ov-state">Kamu tidak sedang meminjam buku.</div>
          ) : (
            <div className="ov-table-wrap">
              <table className="ov-table">
                <thead>
                  <tr>
                    <th>Judul Buku</th>
                    <th className="ov-hide-sm">Tanggal Pinjam</th>
                    <th>Batas Kembali</th>
                    <th>Sisa Hari</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {borrowedRows.map((row) => {
                    const days = daysFromToday(row.due_date);
                    const late = days !== null && days < 0;

                    return (
                      <tr key={row.key}>
                        <td>
                          <strong>
                            {row.title}
                            {row.quantity > 1 ? ` ×${row.quantity}` : ""}
                          </strong>
                          <small>{row.author}</small>
                        </td>
                        <td className="ov-hide-sm">{formatDate(row.loan_date)}</td>
                        <td>{formatDate(row.due_date)}</td>
                        <td>{dayLabel(days)}</td>
                        <td>
                          <span className={`ov-badge ov-badge-${late ? "danger" : "info"}`}>
                            {late ? "Terlambat" : "Dipinjam"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <article className="ov-card">
          <div className="ov-card-head">
            <h2 className="ov-card-title">Katalog &amp; Rekomendasi Buku</h2>
            <button
              type="button"
              className="ov-link"
              onClick={() => navigate("/anggota/katalog")}
            >
              Semua buku <ArrowRight size={15} />
            </button>
          </div>

          {loadingBooks ? (
            <div className="ov-state">Memuat katalog...</div>
          ) : recommended.length === 0 ? (
            <div className="ov-state">Belum ada buku yang tersedia.</div>
          ) : (
            <div className="ov-books">
              {recommended.map((book) => (
                <div className="ov-book" key={book.id}>
                  <div className="ov-book-cover">
                    {book.cover_url ? (
                      <img
                        src={book.cover_url}
                        alt=""
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <BookOpen size={20} />
                    )}
                  </div>

                  <div className="ov-book-info">
                    <strong title={book.title}>{book.title}</strong>
                    <small>{book.author}</small>
                    <span className="ov-book-stock">
                      Stok: <b>{book.available_stock} tersedia</b>
                    </span>
                    <button
                      type="button"
                      className="ov-mini"
                      onClick={() => {
                        if (onRequest) {
                          onRequest(book);
                        } else {
                          navigate("/anggota/katalog", {
                            state: {
                              selectedBook: book,
                            },
                          });
                        }
                      }}
                    >
                      <Plus size={13} /> Ajukan Pinjam
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>
    </div>
  );
}

export default MemberOverview;

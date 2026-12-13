
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  LayoutDashboard,
  Library,
  BookMarked,
  CalendarDays,
  Megaphone,
  Search,
  RefreshCw,
  BookX,
  History,
  AlertCircle,
  Plus,
  Minus,
  Send,
  Trash2,
  CheckCircle2,
  X,
} from "lucide-react";

import api from "../services/api";
import AppShell from "../components/AppShell";
import MemberOverview from "../components/MemberOverview";
import { clearSession, getStoredUser } from "../utils/session";
import { getErrorMessage } from "../utils/errors";
import TodaySchedule from "../components/TodaySchedule";
import MemberAnnouncements from "../components/MemberAnnouncements";

function Member() {
  const navigate = useNavigate();

  const user = getStoredUser();
  const [activeSection, setActiveSection] = useState("dashboard");

  // State katalog
  const [books, setBooks] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [bookError, setBookError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // State peminjaman
  const [loans, setLoans] = useState([]);
  const [loadingLoans, setLoadingLoans] = useState(true);
  const [loanError, setLoanError] = useState("");

  // State pengajuan peminjaman
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBooks, setSelectedBooks] = useState([]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Mengambil katalog buku
  const fetchBooks = async () => {
    try {
      setLoadingBooks(true);
      setBookError("");

      const response = await api.get("/books");

      if (Array.isArray(response.data?.data)) {
        setBooks(response.data.data);
      } else {
        throw new Error("Format data buku tidak sesuai.");
      }
    } catch (error) {
      setBookError(
        getErrorMessage(error, "Gagal mengambil katalog buku.")
      );
    } finally {
      setLoadingBooks(false);
    }
  };

  // Mengambil riwayat peminjaman anggota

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
        getErrorMessage(error, "Gagal mengambil riwayat peminjaman.")
      );
    } finally {
      setLoadingLoans(false);
    }
  };


  useEffect(() => {
    fetchBooks();
    fetchLoans();
  }, []);

  // Pencarian buku
  const filteredBooks = books.filter((book) => {
    const keyword = searchTerm.toLowerCase().trim();

    return (
      book.title?.toLowerCase().includes(keyword) ||
      book.author?.toLowerCase().includes(keyword) ||
      book.category_name?.toLowerCase().includes(keyword)
    );
  });

  // Format tanggal
  const formatDate = (date) => {
    if (!date) return "Belum ditentukan";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Tanggal tidak tersedia";
    }

    return parsedDate.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  // Label status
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

  // Membuka modal pengajuan
  const openLoanModal = (book = null) => {
    setSubmitError("");
    setSuccessMessage("");

    if (book) {
      setSelectedBooks((current) => {
        const exists = current.some(
          (item) => item.book_id === book.id
        );

        if (exists) return current;

        return [
          ...current,
          {
            book_id: book.id,
            quantity: 1,
          },
        ];
      });
    }

    setModalOpen(true);
  };

  // Memilih atau menghapus buku
  const toggleBook = (book) => {
    setSelectedBooks((current) => {
      const exists = current.some(
        (item) => item.book_id === book.id
      );

      if (exists) {
        return current.filter(
          (item) => item.book_id !== book.id
        );
      }

      return [
        ...current,
        {
          book_id: book.id,
          quantity: 1,
        },
      ];
    });
  };

  // Mengubah jumlah buku
  const changeQuantity = (bookId, quantity) => {
    setSelectedBooks((current) =>
      current.map((item) =>
        item.book_id === bookId
          ? { ...item, quantity }
          : item
      )
    );
  };

  // Menghapus buku dari pengajuan
  const removeSelectedBook = (bookId) => {
    setSelectedBooks((current) =>
      current.filter((item) => item.book_id !== bookId)
    );
  };

  // Mengirim pengajuan peminjaman
  const handleSubmitLoan = async (event) => {
    event.preventDefault();

    setSubmitError("");
    setSuccessMessage("");

    if (selectedBooks.length === 0) {
      setSubmitError("Pilih minimal satu buku terlebih dahulu.");
      return;
    }

    for (const item of selectedBooks) {
      const book = books.find(
        (current) => current.id === item.book_id
      );

      if (!book) {
        setSubmitError("Data buku tidak ditemukan.");
        return;
      }

      if (
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        setSubmitError("Jumlah buku minimal 1.");
        return;
      }

      if (item.quantity > Number(book.available_stock)) {
        setSubmitError(
          `Stok buku "${book.title}" tidak mencukupi.`
        );
        return;
      }
    }

    try {
      setSubmitting(true);

      const payload = {
        items: selectedBooks.map((item) => ({
          book_id: Number(item.book_id),
          quantity: Number(item.quantity),
        })),
        notes: notes.trim() || null,
      };

      await api.post("/loans", payload);

      setSuccessMessage(
        "Pengajuan peminjaman berhasil dikirim!"
      );

      setSelectedBooks([]);
      setNotes("");
      setModalOpen(false);

      await fetchLoans();
    } catch (error) {
      setSubmitError(
        getErrorMessage(error, "Pengajuan peminjaman gagal dikirim.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    navigate("/login", { replace: true });
  };

  const scrollToCatalog = () => {
    setActiveSection("katalog");
    document.getElementById("katalog")?.scrollIntoView({ behavior: "smooth" });
  };

  const overdueCount = loans.filter((loan) => {
    if (loan.status !== "borrowed" || !loan.due_date) return false;
    const due = new Date(loan.due_date);
    due.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return due < today;
  }).length;

  const sections = [
    { id: "dashboard", label: "Beranda", icon: LayoutDashboard },
    { id: "jadwal", label: "Jadwal Petugas", icon: CalendarDays },
    { id: "pengumuman", label: "Pengumuman", icon: Megaphone },
    { id: "katalog", label: "Katalog Buku", icon: Library },
    { id: "peminjaman", label: "Peminjaman Saya", icon: BookMarked },
  ];

  return (
    <AppShell
      variant="member"
      user={user}
      roleLabel={
        user?.class_name ? `Anggota • ${user.class_name}` : "Anggota"
      }
      onLogout={handleLogout}
      search={{
        placeholder: "Cari judul buku, penulis, kategori...",
        value: searchTerm,
        onChange: setSearchTerm,
        onSubmit: scrollToCatalog,
      }}
      bell={{
        count: overdueCount,
        label:
          overdueCount > 0
            ? `${overdueCount} peminjaman melewati batas pengembalian`
            : "Tidak ada pemberitahuan",
        onClick: () => {
          setActiveSection("dashboard");
          document
            .getElementById("dipinjam")
            ?.scrollIntoView({ behavior: "smooth" });
        },
      }}
      navItems={sections.map((item) => ({
        ...item,
        href: `#${item.id}`,
        active: activeSection === item.id,
        onSelect: () => setActiveSection(item.id),
      }))}
    >
      <main className="member-content">
        {/* NOTIFIKASI PENGAJUAN */}
        {successMessage && (
          <div className="member-success-message">
            <CheckCircle2 size={20} />
            <span>{successMessage}</span>
            <button
              type="button"
              onClick={() => setSuccessMessage("")}
              aria-label="Tutup pesan"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* BERANDA */}
        <MemberOverview
          user={user}
          loans={loans}
          loadingLoans={loadingLoans}
          books={books}
          loadingBooks={loadingBooks}
          onRequest={openLoanModal}
        />

        {/* JADWAL PETUGAS */}
        <section className="member-section" id="jadwal">
          <div className="member-section-heading">
            <div>
              <span className="member-eyebrow">
                INFORMASI LAYANAN
              </span>
              <h2>Jadwal Petugas Perpustakaan</h2>
              <p>
                Lihat jadwal petugas yang melayani perpustakaan hari ini.
              </p>
            </div>
          </div>

          <TodaySchedule />
        </section>

        {/* PENGUMUMAN */}
        <MemberAnnouncements />

        {/* KATALOG */}
        <section className="member-section" id="katalog">
          <div className="member-section-heading">
            <div>
              <span className="member-eyebrow">
                KOLEKSI PERPUSTAKAAN
              </span>
              <h2>Jelajahi Katalog Buku</h2>
              <p>
                Temukan buku yang ingin kamu baca di perpustakaan.
              </p>
            </div>
          </div>

          <div className="member-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Cari judul, penulis, atau kategori buku..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            <button
              type="button"
              onClick={fetchBooks}
              disabled={loadingBooks}
              title="Muat ulang katalog"
            >
              <RefreshCw size={16} />
            </button>
          </div>

          {!loadingBooks && !bookError && (
            <p className="member-book-count">
              Menampilkan {filteredBooks.length} dari {books.length} buku
            </p>
          )}

          {loadingBooks && (
            <div className="member-empty">
              <RefreshCw size={32} className="member-loading-icon" />
              <h3>Memuat katalog buku...</h3>
              <p>Mohon tunggu sebentar.</p>
            </div>
          )}

          {!loadingBooks && bookError && (
            <div className="member-empty">
              <BookX size={35} />
              <h3>Katalog belum dapat dimuat</h3>
              <p>{bookError}</p>
              <button
                className="member-retry-button"
                onClick={fetchBooks}
                type="button"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {!loadingBooks && !bookError && filteredBooks.length === 0 && (
            <div className="member-empty">
              <Search size={35} />
              <h3>
                {books.length === 0
                  ? "Belum ada koleksi buku"
                  : "Buku tidak ditemukan"}
              </h3>
              <p>
                {books.length === 0
                  ? "Koleksi buku belum tersedia di database."
                  : "Coba gunakan kata kunci yang berbeda."}
              </p>
            </div>
          )}

          {!loadingBooks &&
            !bookError &&
            filteredBooks.length > 0 && (
              <div className="member-book-grid">
                {filteredBooks.map((book) => {
                  const available = Number(book.available_stock) > 0;

                  return (
                    <article className="member-book-card" key={book.id}>
                      <div className="member-book-cover">
                        {book.cover_url ? (
                          <img
                            src={book.cover_url}
                            alt={`Sampul ${book.title}`}
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="member-book-no-cover">
                            <BookOpen size={42} />
                            <span>BOOKLY</span>
                          </div>
                        )}

                        <span
                          className={`member-stock-badge ${available ? "available" : "unavailable"
                            }`}
                        >
                          {available ? "Tersedia" : "Habis"}
                        </span>
                      </div>

                      <div className="member-book-info">
                        <span className="member-book-category">
                          {book.category_name || "Tanpa Kategori"}
                        </span>

                        <h3>{book.title}</h3>

                        <p className="member-book-author">
                          {book.author || "Penulis tidak diketahui"}
                        </p>

                        <div className="member-book-details">
                          <span>
                            {book.publication_year || "Tahun tidak tersedia"}
                          </span>
                          <span>
                            {book.publisher || "Penerbit tidak tersedia"}
                          </span>
                        </div>

                        <div className="member-book-stock">
                          <span>Stok tersedia</span>
                          <strong>
                            {book.available_stock} / {book.total_stock}
                          </strong>
                        </div>

                        {book.shelf_location && (
                          <p className="member-book-location">
                            Lokasi rak: {book.shelf_location}
                          </p>
                        )}

                        <button
                          type="button"
                          className="member-request-button"
                          disabled={!available}
                          onClick={() => openLoanModal(book)}
                        >
                          <Plus size={17} />
                          Ajukan Peminjaman
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
        </section>

        {/* RIWAYAT PEMINJAMAN */}
        <section className="member-section" id="peminjaman">
          <div className="member-section-heading member-loan-heading">
            <div>
              <span className="member-eyebrow">RIWAYAT TRANSAKSI</span>
              <h2>Peminjaman Saya</h2>
              <p>Pantau status dan riwayat buku yang kamu pinjam.</p>
            </div>

            <button
              type="button"
              className="member-request-button"
              onClick={() => openLoanModal()}
            >
              <Plus size={17} />
              Buat Pengajuan
            </button>
          </div>

          {loadingLoans && (
            <div className="member-empty">
              <RefreshCw size={32} className="member-loading-icon" />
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

          {!loadingLoans && !loanError && loans.length === 0 && (
            <div className="member-empty">
              <History size={35} />
              <h3>Belum ada riwayat peminjaman</h3>
              <p>
                Pengajuan peminjaman buku akan muncul di bagian ini.
              </p>
            </div>
          )}

          {!loadingLoans && !loanError && loans.length > 0 && (
            <div className="member-loan-list">
              {loans.map((loan) => (
                <article className="member-loan-card" key={loan.id}>
                  <div className="member-loan-top">
                    <div>
                      <span className="member-loan-code">
                        Kode: {loan.loan_code}
                      </span>
                      <h3>
                        {Array.isArray(loan.items)
                          ? `${loan.items.length} jenis buku`
                          : "Peminjaman buku"}
                      </h3>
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
                      <strong>{formatDate(loan.loan_date)}</strong>
                    </div>
                    <div>
                      <span>Jatuh tempo</span>
                      <strong>{formatDate(loan.due_date)}</strong>
                    </div>
                  </div>

                  <div className="member-loan-books">
                    <strong>Daftar buku</strong>

                    {Array.isArray(loan.items) &&
                      loan.items.map((item) => (
                        <div
                          className="member-loan-book-item"
                          key={item.id}
                        >
                          <div>
                            <BookOpen size={17} />
                            <span>{item.title}</span>
                          </div>
                          <small>
                            {item.returned_quantity} / {item.quantity} kembali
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
              ))}
            </div>
          )}
        </section>
      </main>

      {/* MODAL PENGAJUAN */}
      {modalOpen && (
        <div
          className="member-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !submitting) {
              setModalOpen(false);
            }
          }}
        >
          <div
            className="member-loan-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="loan-modal-title"
          >
            <div className="member-modal-header">
              <div>
                <span className="member-eyebrow">LAYANAN ANGGOTA</span>
                <h2 id="loan-modal-title">Pengajuan Peminjaman</h2>
                <p>Pilih buku dan tentukan jumlah yang ingin dipinjam.</p>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={submitting}
                aria-label="Tutup modal"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmitLoan}>
              <div className="member-modal-body">
                <label className="member-modal-label">
                  Pilih buku
                </label>

                <div className="member-modal-book-list">
                  {books
                    .filter(
                      (book) => Number(book.available_stock) > 0
                    )
                    .map((book) => {
                      const selected = selectedBooks.some(
                        (item) => item.book_id === book.id
                      );

                      return (
                        <label
                          className={`member-modal-book ${selected ? "selected" : ""
                            }`}
                          key={book.id}
                        >
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => toggleBook(book)}
                          />

                          <div className="member-modal-book-info">
                            <strong>{book.title}</strong>
                            <span>
                              {book.author || "Penulis tidak diketahui"}
                            </span>
                          </div>

                          <small>
                            Stok: {book.available_stock}
                          </small>
                        </label>
                      );
                    })}

                  {books.filter(
                    (book) => Number(book.available_stock) > 0
                  ).length === 0 && (
                      <p className="member-modal-empty">
                        Tidak ada buku yang tersedia saat ini.
                      </p>
                    )}
                </div>

                <label className="member-modal-label">
                  Buku yang dipilih ({selectedBooks.length})
                </label>

                {selectedBooks.length === 0 ? (
                  <p className="member-selected-empty">
                    Belum ada buku yang dipilih.
                  </p>
                ) : (
                  <div className="member-selected-list">
                    {selectedBooks.map((item) => {
                      const book = books.find(
                        (current) => current.id === item.book_id
                      );

                      if (!book) return null;

                      return (
                        <div
                          className="member-selected-book"
                          key={item.book_id}
                        >
                          <div className="member-selected-book-info">
                            <strong>{book.title}</strong>
                            <small>
                              Stok tersedia: {book.available_stock}
                            </small>
                          </div>

                          <div className="member-quantity-control">
                            <button
                              type="button"
                              onClick={() =>
                                changeQuantity(
                                  item.book_id,
                                  Math.max(1, item.quantity - 1)
                                )
                              }
                              disabled={item.quantity <= 1}
                              aria-label="Kurangi jumlah"
                            >
                              <Minus size={15} />
                            </button>

                            <span>{item.quantity}</span>

                            <button
                              type="button"
                              onClick={() =>
                                changeQuantity(
                                  item.book_id,
                                  Math.min(
                                    Number(book.available_stock),
                                    item.quantity + 1
                                  )
                                )
                              }
                              disabled={
                                item.quantity >=
                                Number(book.available_stock)
                              }
                              aria-label="Tambah jumlah"
                            >
                              <Plus size={15} />
                            </button>

                            <button
                              type="button"
                              className="member-remove-book"
                              onClick={() =>
                                removeSelectedBook(item.book_id)
                              }
                              aria-label="Hapus buku"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <label
                  className="member-modal-label"
                  htmlFor="loan-notes"
                >
                  Catatan (opsional)
                </label>

                <textarea
                  id="loan-notes"
                  className="member-modal-textarea"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  maxLength={500}
                  rows={3}
                  placeholder="Tambahkan catatan jika diperlukan..."
                />

                <small className="member-character-count">
                  {notes.length}/500 karakter
                </small>

                {submitError && (
                  <div className="member-form-error">
                    <AlertCircle size={18} />
                    <span>{submitError}</span>
                  </div>
                )}
              </div>

              <div className="member-modal-footer">
                <button
                  type="button"
                  className="member-modal-cancel"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="member-modal-submit"
                  disabled={submitting || selectedBooks.length === 0}
                >
                  {submitting ? (
                    <>
                      <RefreshCw size={17} className="member-loading-icon" />
                      Mengirim...
                    </>
                  ) : (
                    <>
                      <Send size={17} />
                      Kirim Pengajuan
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="member-footer">
        © {new Date().getFullYear()} Bookly · Perpustakaan SMA Babussalam
      </footer>
    </AppShell>
  );
}

export default Member;
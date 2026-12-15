import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    BookOpen,
    Search,
    RefreshCw,
    BookX,
    Plus,
    Minus,
    Send,
    Trash2,
    AlertCircle,
    X,
    CheckCircle2,
} from "lucide-react";

import api from "../../services/api";
import { getErrorMessage } from "../../utils/errors";

function MemberCatalog() {
    const location = useLocation();
    const navigate = useNavigate();
    const [books, setBooks] = useState([]);
    const [loadingBooks, setLoadingBooks] = useState(true);
    const [bookError, setBookError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [detailBook, setDetailBook] = useState(null);

    const [modalOpen, setModalOpen] = useState(false);
    const [selectedBooks, setSelectedBooks] = useState([]);
    const [notes, setNotes] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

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

    useEffect(() => {
        fetchBooks();
    }, []);
    useEffect(() => {
        const selectedBook = location.state?.selectedBook;

        if (!selectedBook || loadingBooks) return;

        const book = books.find(
            (item) => String(item.id) === String(selectedBook.id)
        );

        if (book && Number(book.available_stock) > 0) {
            setSelectedBooks((current) => {
                const exists = current.some(
                    (item) => String(item.book_id) === String(book.id)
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

            setSubmitError("");
            setSuccessMessage("");
            setModalOpen(true);
        } else {
            setSubmitError(
                "Buku yang dipilih tidak tersedia atau stoknya sudah habis."
            );
            setModalOpen(true);
        }

        navigate(location.pathname, {
            replace: true,
            state: null,
        });
    }, [books, loadingBooks, location.state, location.pathname, navigate]);

    const categories = Array.from(
        new Map(
            books.map((book) => [
                String(book.category_id ?? book.category_name ?? "uncategorized"),
                {
                    id: String(
                        book.category_id ?? book.category_name ?? "uncategorized"
                    ),
                    name: book.category_name || "Tanpa Kategori",
                },
            ])
        ).values()
    );

    const filteredBooks = books.filter((book) => {
        const keyword = searchTerm.toLowerCase().trim();

        const matchesSearch =
            book.title?.toLowerCase().includes(keyword) ||
            book.author?.toLowerCase().includes(keyword) ||
            book.category_name?.toLowerCase().includes(keyword);

        const categoryKey = String(
            book.category_id ?? book.category_name ?? "uncategorized"
        );

        const matchesCategory =
            selectedCategory === "all" ||
            categoryKey === selectedCategory;

        return matchesSearch && matchesCategory;
    });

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

    const changeQuantity = (bookId, quantity) => {
        setSelectedBooks((current) =>
            current.map((item) =>
                item.book_id === bookId
                    ? { ...item, quantity }
                    : item
            )
        );
    };

    const removeSelectedBook = (bookId) => {
        setSelectedBooks((current) =>
            current.filter((item) => item.book_id !== bookId)
        );
    };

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

            await fetchBooks();
        } catch (error) {
            setSubmitError(
                getErrorMessage(error, "Pengajuan peminjaman gagal dikirim.")
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="member-content">

            {successMessage && (
                <div className="member-success-message">
                    <CheckCircle2 size={20} />

                    <span>{successMessage}</span>

                    <button
                        type="button"
                        onClick={() => navigate("/anggota/peminjaman")}
                        className="member-view-loans-button"
                    >
                        Lihat Riwayat
                    </button>

                    <button
                        type="button"
                        onClick={() => setSuccessMessage("")}
                        aria-label="Tutup pesan"
                    >
                        <X size={18} />
                    </button>
                </div>
            )}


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

                <div className="member-catalog-filter">
                    <label htmlFor="category-filter">Filter kategori:</label>

                    <select
                        id="category-filter"
                        value={selectedCategory}
                        onChange={(event) => setSelectedCategory(event.target.value)}
                    >
                        <option value="all">Semua Kategori</option>

                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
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

                {!loadingBooks && !bookError && filteredBooks.length > 0 && (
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
                                            className="member-detail-button"
                                            onClick={() => setDetailBook(book)}
                                        >
                                            <BookOpen size={17} />
                                            Detail Buku
                                        </button>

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

            {detailBook && (
                <div
                    className="member-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setDetailBook(null);
                        }
                    }}
                >
                    <div
                        className="member-detail-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="detail-book-title"
                    >
                        <div className="member-modal-header">
                            <div>
                                <span className="member-eyebrow">
                                    INFORMASI KOLEKSI
                                </span>
                                <h2 id="detail-book-title">Detail Buku</h2>
                            </div>

                            <button
                                type="button"
                                onClick={() => setDetailBook(null)}
                                aria-label="Tutup detail buku"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <div className="member-detail-body">
                            <h3>{detailBook.title}</h3>

                            <p>
                                <strong>Penulis:</strong>{" "}
                                {detailBook.author || "Tidak tersedia"}
                            </p>

                            <p>
                                <strong>Penerbit:</strong>{" "}
                                {detailBook.publisher || "Tidak tersedia"}
                            </p>

                            <p>
                                <strong>Tahun terbit:</strong>{" "}
                                {detailBook.publication_year || "Tidak tersedia"}
                            </p>

                            <p>
                                <strong>ISBN:</strong>{" "}
                                {detailBook.isbn || "Tidak tersedia"}
                            </p>

                            <p>
                                <strong>Kategori:</strong>{" "}
                                {detailBook.category_name || "Tanpa Kategori"}
                            </p>

                            <p>
                                <strong>Lokasi rak:</strong>{" "}
                                {detailBook.shelf_location || "Tidak tersedia"}
                            </p>

                            <p>
                                <strong>Stok tersedia:</strong>{" "}
                                {detailBook.available_stock} / {detailBook.total_stock}
                            </p>

                            {detailBook.description && (
                                <p>
                                    <strong>Deskripsi:</strong>{" "}
                                    {detailBook.description}
                                </p>
                            )}
                        </div>

                        <div className="member-detail-footer">
                            <button
                                type="button"
                                className="member-modal-cancel"
                                onClick={() => setDetailBook(null)}
                            >
                                Tutup
                            </button>

                            <button
                                type="button"
                                className="member-request-button"
                                disabled={Number(detailBook.available_stock) <= 0}
                                onClick={() => {
                                    const book = detailBook;
                                    setDetailBook(null);
                                    openLoanModal(book);
                                }}
                            >
                                <Plus size={17} />
                                Ajukan Peminjaman
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {modalOpen && (
                <div
                    className="member-modal-overlay"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            !submitting
                        ) {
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
                                <span className="member-eyebrow">
                                    LAYANAN ANGGOTA
                                </span>
                                <h2 id="loan-modal-title">
                                    Pengajuan Peminjaman
                                </h2>
                                <p>
                                    Pilih buku dan tentukan jumlah yang ingin dipinjam.
                                </p>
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
                                            <RefreshCw
                                                size={17}
                                                className="member-loading-icon"
                                            />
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
        </main>
    );
}

export default MemberCatalog;

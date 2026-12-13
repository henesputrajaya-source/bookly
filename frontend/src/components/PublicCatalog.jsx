
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    BookOpen,
    Search,
    RefreshCw,
    BookX,
    X,
    Eye,
    Library,
} from "lucide-react";

import api from "../services/api";
import { getErrorMessage } from "../utils/errors";

function PublicCatalog() {
    const [books, setBooks] = useState([]);
    const [categories, setCategories] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [selectedBook, setSelectedBook] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchCatalog = async () => {
        try {
            setLoading(true);
            setError("");

            const [booksResponse, categoriesResponse] = await Promise.all([
                api.get("/books"),
                api.get("/categories"),
            ]);

            const bookData = booksResponse.data?.data;
            const categoryData = categoriesResponse.data?.data;

            if (!Array.isArray(bookData)) {
                throw new Error("Format data buku tidak sesuai.");
            }

            if (!Array.isArray(categoryData)) {
                throw new Error("Format data kategori tidak sesuai.");
            }

            setBooks(bookData);
            setCategories(categoryData);
        } catch (err) {
            setError(
                getErrorMessage(err, "Katalog buku belum dapat dimuat.")
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCatalog();
    }, []);

    const filteredBooks = useMemo(() => {
        const keyword = searchTerm.toLowerCase().trim();

        return books.filter((book) => {
            const matchesSearch =
                !keyword ||
                book.title?.toLowerCase().includes(keyword) ||
                book.author?.toLowerCase().includes(keyword) ||
                book.category_name?.toLowerCase().includes(keyword);

            const matchesCategory =
                selectedCategory === "all" ||
                String(book.category_id) === String(selectedCategory);

            return matchesSearch && matchesCategory;
        });
    }, [books, searchTerm, selectedCategory]);

    const availableCount = books.filter(
        (book) => Number(book.available_stock) > 0
    ).length;

    return (
        <section className="public-catalog-section" id="katalog">
            <div className="public-catalog-container">

                <div className="public-catalog-heading">
                    <span className="public-catalog-eyebrow">
                        <Library size={15} />
                        KOLEKSI PERPUSTAKAAN
                    </span>

                    <h2>Jelajahi Koleksi Buku</h2>

                    <p>
                        Temukan berbagai koleksi buku yang tersedia
                        di Perpustakaan SMA Babussalam.
                    </p>
                </div>

                <div className="public-catalog-summary">
                    <div>
                        <strong>{books.length}</strong>
                        <span>Total koleksi buku</span>
                    </div>

                    <div>
                        <strong>{availableCount}</strong>
                        <span>Judul tersedia</span>
                    </div>
                </div>

                <div className="public-catalog-toolbar">
                    <div className="public-catalog-search">
                        <Search size={19} />

                        <input
                            type="text"
                            placeholder="Cari judul, penulis, atau kategori..."
                            value={searchTerm}
                            onChange={(event) =>
                                setSearchTerm(event.target.value)
                            }
                        />

                        {searchTerm && (
                            <button
                                type="button"
                                onClick={() => setSearchTerm("")}
                                aria-label="Hapus pencarian"
                            >
                                <X size={17} />
                            </button>
                        )}
                    </div>

                    <select
                        value={selectedCategory}
                        onChange={(event) =>
                            setSelectedCategory(event.target.value)
                        }
                        aria-label="Filter kategori buku"
                    >
                        <option value="all">Semua Kategori</option>

                        {categories.map((category) => (
                            <option
                                key={category.id}
                                value={category.id}
                            >
                                {category.name}
                            </option>
                        ))}
                    </select>

                    <button
                        type="button"
                        className="public-catalog-refresh"
                        onClick={fetchCatalog}
                        disabled={loading}
                        title="Muat ulang katalog"
                        aria-label="Muat ulang katalog"
                    >
                        <RefreshCw size={17} />
                    </button>
                </div>

                {!loading && !error && (
                    <p className="public-catalog-count">
                        Menampilkan {filteredBooks.length} dari {books.length} buku
                    </p>
                )}

                {loading && (
                    <div className="public-catalog-state">
                        <RefreshCw size={32} className="public-catalog-spinner" />
                        <h3>Memuat katalog buku...</h3>
                        <p>Mohon tunggu sebentar.</p>
                    </div>
                )}

                {!loading && error && (
                    <div className="public-catalog-state">
                        <BookX size={38} />
                        <h3>Katalog belum dapat dimuat</h3>
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={fetchCatalog}
                        >
                            Coba Lagi
                        </button>
                    </div>
                )}

                {!loading && !error && filteredBooks.length === 0 && (
                    <div className="public-catalog-state">
                        <Search size={38} />

                        <h3>
                            {books.length === 0
                                ? "Belum ada koleksi buku"
                                : "Buku tidak ditemukan"}
                        </h3>

                        <p>
                            {books.length === 0
                                ? "Koleksi buku belum tersedia."
                                : "Coba kata kunci atau kategori lainnya."}
                        </p>
                    </div>
                )}

                {!loading && !error && filteredBooks.length > 0 && (
                    <div className="public-catalog-grid">
                        {filteredBooks.map((book) => {
                            const available =
                                Number(book.available_stock) > 0;

                            return (
                                <article
                                    className="public-book-card"
                                    key={book.id}
                                >
                                    <div className="public-book-cover">
                                        {book.cover_url ? (
                                            <img
                                                src={book.cover_url}
                                                alt={`Sampul ${book.title}`}
                                                onError={(event) => {
                                                    event.currentTarget.style.display = "none";
                                                }}
                                            />
                                        ) : (
                                            <div className="public-book-no-cover">
                                                <BookOpen size={43} />
                                                <span>BOOKLY</span>
                                            </div>
                                        )}

                                        <span
                                            className={`public-book-status ${
                                                available
                                                    ? "available"
                                                    : "unavailable"
                                            }`}
                                        >
                                            {available ? "Tersedia" : "Habis"}
                                        </span>
                                    </div>

                                    <div className="public-book-info">
                                        <span className="public-book-category">
                                            {book.category_name || "Tanpa Kategori"}
                                        </span>

                                        <h3>{book.title}</h3>

                                        <p className="public-book-author">
                                            {book.author || "Penulis tidak diketahui"}
                                        </p>

                                        <div className="public-book-stock">
                                            <span>Stok tersedia</span>
                                            <strong>
                                                {book.available_stock} / {book.total_stock}
                                            </strong>
                                        </div>

                                        <button
                                            type="button"
                                            className="public-book-detail-button"
                                            onClick={() => setSelectedBook(book)}
                                        >
                                            <Eye size={17} />
                                            Detail Buku
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}

                <div className="public-catalog-login">
                    <p>
                        Ingin meminjam buku dari koleksi kami?
                    </p>

                    <Link to="/login">
                        Masuk sebagai Anggota
                    </Link>
                </div>
            </div>

            {selectedBook && (
                <div
                    className="public-book-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelectedBook(null);
                        }
                    }}
                >
                    <article
                        className="public-book-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="public-book-modal-title"
                    >
                        <div className="public-book-modal-header">
                            <span>DETAIL KOLEKSI</span>

                            <button
                                type="button"
                                onClick={() => setSelectedBook(null)}
                                aria-label="Tutup detail buku"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <div className="public-book-modal-content">
                            <div className="public-book-modal-cover">
                                {selectedBook.cover_url ? (
                                    <img
                                        src={selectedBook.cover_url}
                                        alt={`Sampul ${selectedBook.title}`}
                                        onError={(event) => {
                                            event.currentTarget.style.display = "none";
                                        }}
                                    />
                                ) : (
                                    <BookOpen size={55} />
                                )}
                            </div>

                            <div className="public-book-modal-info">
                                <span className="public-book-category">
                                    {selectedBook.category_name || "Tanpa Kategori"}
                                </span>

                                <h2 id="public-book-modal-title">
                                    {selectedBook.title}
                                </h2>

                                <p>
                                    {selectedBook.author || "Penulis tidak diketahui"}
                                </p>

                                <dl>
                                    <div>
                                        <dt>Penerbit</dt>
                                        <dd>{selectedBook.publisher || "-"}</dd>
                                    </div>

                                    <div>
                                        <dt>Tahun terbit</dt>
                                        <dd>{selectedBook.publication_year || "-"}</dd>
                                    </div>

                                    <div>
                                        <dt>ISBN</dt>
                                        <dd>{selectedBook.isbn || "-"}</dd>
                                    </div>

                                    <div>
                                        <dt>Lokasi rak</dt>
                                        <dd>{selectedBook.shelf_location || "-"}</dd>
                                    </div>

                                    <div>
                                        <dt>Stok tersedia</dt>
                                        <dd>
                                            {selectedBook.available_stock} / {selectedBook.total_stock}
                                        </dd>
                                    </div>
                                </dl>

                                <div className="public-book-description">
                                    <strong>Deskripsi</strong>
                                    <p>
                                        {selectedBook.description ||
                                            "Belum ada deskripsi untuk buku ini."}
                                    </p>
                                </div>

                                <Link
                                    to="/login"
                                    className="public-book-login-button"
                                >
                                    Masuk untuk Meminjam
                                </Link>
                            </div>
                        </div>
                    </article>
                </div>
            )}
        </section>
    );
}

export default PublicCatalog;

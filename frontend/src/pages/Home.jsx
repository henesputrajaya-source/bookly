
import { Link } from "react-router-dom";
import {
  BookOpen,
  ArrowRight,
  UserRound,
  ShieldCheck,
  CheckCircle2,
  Clock3,
  LibraryBig,
  Sparkles,
  BookMarked,
} from "lucide-react";
import heroImage from "../assets/hero.png";
import Announcements from "../components/Announcements";

function Home() {
  return (
    <div className="home-page">
      <header className="home-header">
        <div className="home-nav">
          <Link to="/" className="brand">
            <div className="brand-icon">
              <BookOpen size={25} />
            </div>
            <div className="brand-text">
              <h2>Bookly<span>.</span></h2>
              <span>LIBRARY MANAGEMENT SYSTEM</span>
            </div>
          </Link>

          <nav className="nav-links">
            <a href="#beranda">Beranda</a>
            <a href="#katalog">Koleksi</a>
            <a href="#pengumuman">Pengumuman</a>
            <a href="#akses">Layanan</a>
          </nav>

          <Link to="/login" className="nav-login">
            Masuk <ArrowRight size={17} />
          </Link>
        </div>
      </header>

      <main className="home-main">
        <section className="hero-section" id="beranda">
          <div className="hero-content">
            <div className="hero-badges">
              <span className="open-badge">
                <Sparkles size={15} />
                Ruang untuk bertumbuh
              </span>
              <span className="collection-badge">
                <LibraryBig size={15} />
                SMA Babussalam
              </span>
            </div>

            <h1>
              Membuka Jendela Dunia,
              <span> Melalui Setiap Buku.</span>
            </h1>

            <p>
              Selamat datang di Bookly, pusat layanan perpustakaan
              SMA Babussalam. Temukan koleksi bacaan, jelajahi
              pengetahuan, dan nikmati layanan perpustakaan
              dalam satu ruang digital.
            </p>

            <div className="hero-actions">
              <Link to="/login" className="primary-button">
                <BookOpen size={19} />
                Jelajahi Perpustakaan
              </Link>

              <a href="#katalog" className="secondary-button">
                Kenali Koleksi <ArrowRight size={18} />
              </a>
            </div>

            <div className="hero-note">
              <CheckCircle2 size={17} />
              Satu platform untuk layanan perpustakaan yang lebih mudah.
            </div>
          </div>

          <div className="hero-visual">
            <img
              src={heroImage}
              alt="Suasana ruang baca perpustakaan"
            />

            <div className="visual-caption">
              <div className="caption-icon">
                <BookOpen size={20} />
              </div>
              <div>
                <strong>Knowledge Begins Here</strong>
                <span>Temukan inspirasi dalam setiap halaman.</span>
              </div>
            </div>

            <div className="hero-image-label">
              <span>BOOKLY</span>
              <span>EST. SMA BABUSSALAM</span>
            </div>
          </div>
        </section>

        <section className="catalog-section" id="katalog">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">
                <BookMarked size={15} />
                DISCOVER & READ
              </span>
              <h2>Pengetahuan Dimulai dari Sini.</h2>
              <p>
                Setiap buku menyimpan cerita dan wawasan baru.
                Jelajahi koleksi perpustakaan SMA Babussalam.
              </p>
            </div>

            <Link to="/login" className="text-link">
              Jelajahi Koleksi <ArrowRight size={17} />
            </Link>
          </div>

          <div className="catalog-placeholder">
            <div className="catalog-decoration">
              <BookOpen size={34} />
            </div>
            <div>
              <span className="section-eyebrow">OUR COLLECTION</span>
              <h3>Koleksi Buku Bookly</h3>
              <p>
                Temukan informasi buku dan ketersediaan koleksi
                melalui katalog perpustakaan digital.
              </p>
              <Link to="/login" className="catalog-link">
                Buka katalog <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        <Announcements />

        <section className="access-section" id="akses">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">LIBRARY SERVICES</span>
              <h2>Satu Perpustakaan, Dua Akses.</h2>
              <p>
                Pilih portal sesuai peran Anda untuk menikmati
                layanan Bookly.
              </p>
            </div>
          </div>

          <div className="access-grid">
            <article className="access-card">
              <div className="access-card-top">
                <span className="role-label">01 / MEMBER PORTAL</span>
                <div className="access-icon member-icon">
                  <UserRound size={25} />
                </div>
              </div>

              <h3>Portal Anggota</h3>
              <p>
                Ruang bagi siswa dan guru untuk menemukan buku
                dan mengakses layanan peminjaman.
              </p>

              <ul>
                <li><CheckCircle2 size={17} /> Melihat katalog dan stok buku</li>
                <li><CheckCircle2 size={17} /> Mengajukan peminjaman</li>
                <li><CheckCircle2 size={17} /> Memantau riwayat pinjaman</li>
              </ul>

              <Link to="/login" className="card-button member-button">
                Masuk sebagai Anggota <ArrowRight size={17} />
              </Link>
            </article>

            <article className="access-card">
              <div className="access-card-top">
                <span className="role-label">02 / ADMIN PORTAL</span>
                <div className="access-icon admin-icon">
                  <ShieldCheck size={25} />
                </div>
              </div>

              <h3>Portal Pengelola</h3>
              <p>
                Pusat pengelolaan koleksi, anggota, transaksi
                sirkulasi, dan operasional perpustakaan.
              </p>

              <ul>
                <li><CheckCircle2 size={17} /> Mengelola data buku dan anggota</li>
                <li><CheckCircle2 size={17} /> Mengelola peminjaman dan pengembalian</li>
                <li><CheckCircle2 size={17} /> Mengatur jadwal petugas</li>
              </ul>

              <Link to="/login" className="card-button admin-button">
                Masuk sebagai Pengelola <ArrowRight size={17} />
              </Link>
            </article>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <strong>Bookly<span>.</span></strong>
        <span>
          Sistem Informasi Pengelolaan Perpustakaan SMA Babussalam
        </span>
      </footer>
    </div>
  );
}

export default Home;

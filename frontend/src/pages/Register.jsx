
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  UserRound,
  CheckCircle2,
  Sparkles,
  Hash,
  GraduationCap,
} from "lucide-react";
import heroImage from "../assets/hero.png";
import api from "../services/api";
import { getErrorMessage } from "../utils/errors";

function Register() {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    student_number: "",
    class_name: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setError("");

    if (
      !formData.full_name.trim() ||
      !formData.email.trim() ||
      !formData.student_number.trim() ||
      !formData.class_name.trim() ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setError("Semua kolom wajib diisi.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Konfirmasi password tidak sesuai.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/auth/register", {
        full_name: formData.full_name.trim(),
        email: formData.email.trim(),
        student_number: formData.student_number.trim(),
        class_name: formData.class_name.trim(),
        password: formData.password,
      });

      setSuccess(true);
    } catch (err) {
      setError(
        getErrorMessage(err, "Registrasi gagal. Silakan coba kembali.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <header className="login-header">
        <Link to="/" className="login-brand">
          <div className="login-brand-icon">
            <BookOpen size={25} />
          </div>

          <div className="login-brand-text">
            <h2>Bookly<span>.</span></h2>
            <span>LIBRARY MANAGEMENT SYSTEM</span>
          </div>
        </Link>

        <Link to="/" className="back-home">
          <ArrowLeft size={17} />
          Kembali ke Beranda
        </Link>
      </header>

      <main className="login-main">
        <section className="login-intro">
          <div className="login-intro-content">
            <span className="login-eyebrow">
              <Sparkles size={15} />
              BERGABUNG BERSAMA BOOKLY
            </span>

            <h1>
              Mulai Perjalanan
              <br />
              <span>Literasi Anda.</span>
            </h1>

            <p>
              Buat akun perpustakaan digital SMA Babussalam
              dan nikmati kemudahan mencari buku, mengajukan
              peminjaman, serta memantau aktivitas membaca Anda.
            </p>

            <div className="login-info-card">
              <div className="login-info-icon">
                <BookOpen size={23} />
              </div>

              <div>
                <strong>Perpustakaan dalam genggaman</strong>
                <span>
                  Akses katalog dan layanan perpustakaan
                  melalui satu akun Bookly.
                </span>
              </div>
            </div>
          </div>

          <div className="login-intro-visual">
            <img
              src={heroImage}
              alt="Rak koleksi buku perpustakaan"
            />

            <div className="login-image-caption">
              <span>BOOKLY · SMA BABUSSALAM</span>
              <strong>Knowledge Begins Here.</strong>
            </div>
          </div>

          <div className="login-benefit">
            <CheckCircle2 size={17} />
            Pendaftaran akun anggota secara online.
          </div>
        </section>

        <section className="login-card">
          {!success ? (
            <>
              <div className="login-card-heading">
                <span className="section-eyebrow">REGISTRASI BOOKLY</span>
                <h2>Buat Akun Baru.</h2>
                <p>
                  Lengkapi data berikut untuk mendaftar sebagai anggota.
                </p>
              </div>

              <form onSubmit={handleRegister}>
                <div className="login-field">
                  <label htmlFor="full_name">Nama Lengkap</label>
                  <div className="login-input-wrap">
                    <UserRound size={19} />
                    <input
                      id="full_name"
                      name="full_name"
                      type="text"
                      placeholder="Masukkan nama lengkap"
                      value={formData.full_name}
                      onChange={handleChange}
                      autoComplete="name"
                      required
                    />
                  </div>
                </div>

                <div className="login-field">
                  <label htmlFor="email">Alamat Email</label>
                  <div className="login-input-wrap">
                    <Mail size={19} />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="nama@email.com"
                      value={formData.email}
                      onChange={handleChange}
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="login-field">
                  <label htmlFor="student_number">Nomor Induk Siswa (NIS)</label>
                  <div className="login-input-wrap">
                    <Hash size={19} />
                    <input
                      id="student_number"
                      name="student_number"
                      type="text"
                      placeholder="Masukkan NIS"
                      value={formData.student_number}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="login-field">
                  <label htmlFor="class_name">Kelas</label>
                  <div className="login-input-wrap">
                    <GraduationCap size={19} />
                    <input
                      id="class_name"
                      name="class_name"
                      type="text"
                      placeholder="Contoh: XI IPA 1"
                      value={formData.class_name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="login-field">
                  <label htmlFor="password">Password</label>
                  <div className="login-input-wrap">
                    <LockKeyhole size={19} />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Buat password"
                      value={formData.password}
                      onChange={handleChange}
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword
                          ? "Sembunyikan password"
                          : "Tampilkan password"
                      }
                    >
                      {showPassword
                        ? <EyeOff size={19} />
                        : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                <div className="login-field">
                  <label htmlFor="confirmPassword">Konfirmasi Password</label>
                  <div className="login-input-wrap">
                    <LockKeyhole size={19} />
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Ulangi password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Sembunyikan password"
                          : "Tampilkan password"
                      }
                    >
                      {showConfirmPassword
                        ? <EyeOff size={19} />
                        : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="login-error" role="alert">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="login-submit"
                  disabled={loading}
                >
                  {loading ? "Memproses..." : "Daftar Sekarang"}
                </button>
              </form>

              <p className="login-security">
                <LockKeyhole size={15} />
                Akun yang dibuat melalui formulir ini memiliki akses anggota.
              </p>

              <p className="register-login-link">
                Sudah memiliki akun? <Link to="/login">Masuk di sini</Link>
              </p>
            </>
          ) : (
            <div className="login-card-heading">
              <CheckCircle2
                size={48}
                color="#16a34a"
                style={{ marginBottom: 16 }}
              />
              <span className="section-eyebrow">REGISTRASI BERHASIL</span>
              <h2>Akun Berhasil Dibuat!</h2>
              <p>
                Pendaftaran akun Bookly berhasil. Silakan masuk
                menggunakan email dan password yang telah didaftarkan.
              </p>

              <Link
                to="/login"
                className="login-submit"
                style={{
                  display: "block",
                  textAlign: "center",
                  textDecoration: "none",
                  marginTop: 24,
                }}
              >
                Masuk ke Bookly
              </Link>
            </div>
          )}
        </section>
      </main>

      <footer className="login-footer">
        © {new Date().getFullYear()} Bookly
        <span>·</span>
        Perpustakaan SMA Babussalam
      </footer>
    </div>
  );
}

export default Register;

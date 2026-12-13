
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  UserRound,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import heroImage from "../assets/hero.png";
import api from "../services/api";
import { getErrorMessage } from "../utils/errors";

function Login() {
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState("member");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Email dan password wajib diisi.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      const result = response.data?.data ?? response.data;
      const token = result?.token ?? result?.accessToken;

      if (!token) {
        throw new Error("Token login tidak ditemukan pada respons server.");
      }

      localStorage.setItem("bookly_token", token);

      let user = result?.user ?? result?.profile;

      if (!user) {
        const profileResponse = await api.get("/auth/profile");
        user = profileResponse.data?.data?.user
          ?? profileResponse.data?.data
          ?? profileResponse.data?.user
          ?? profileResponse.data;
      }

      if (!user || user.role !== selectedRole) {
        localStorage.removeItem("bookly_token");
        localStorage.removeItem("bookly_user");

        setError(
          selectedRole === "admin"
            ? "Akun ini bukan akun pengelola perpustakaan."
            : "Akun ini bukan akun anggota perpustakaan."
        );
        return;
      }

      localStorage.setItem("bookly_user", JSON.stringify(user));

      if (user.role === "admin") {
        navigate("/pengelola");
      } else if (user.role === "member") {
        navigate("/anggota");
      } else {
        localStorage.removeItem("bookly_token");
        setError("Role akun tidak dikenali.");
      }
    } catch (err) {
      localStorage.removeItem("bookly_token");
      localStorage.removeItem("bookly_user");

      setError(
        getErrorMessage(err, "Login gagal. Silakan coba kembali.")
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
              SELAMAT DATANG DI BOOKLY
            </span>

            <h1>
              Setiap Buku
              <br />
              Membuka <span>Dunia Baru.</span>
            </h1>

            <p>
              Masuk ke ruang digital perpustakaan SMA Babussalam.
              Temukan pengetahuan, nikmati kemudahan layanan,
              dan lanjutkan perjalanan membaca Anda bersama Bookly.
            </p>

            <div className="login-info-card">
              <div className="login-info-icon">
                <BookOpen size={23} />
              </div>

              <div>
                <strong>Satu sistem, berbagai layanan</strong>
                <span>
                  Katalog, peminjaman, pengembalian,
                  dan pengelolaan perpustakaan.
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
            Layanan perpustakaan dalam satu platform digital.
          </div>
        </section>

        <section className="login-card">
          <div className="login-card-heading">
            <span className="section-eyebrow">PORTAL BOOKLY</span>
            <h2>Selamat Datang Kembali.</h2>
            <p>
              Silakan masuk menggunakan akun perpustakaan Anda.
            </p>
          </div>

          <div className="role-selector">
            <button
              type="button"
              className={`role-option ${selectedRole === "member" ? "active" : ""}`}
              onClick={() => {
                setSelectedRole("member");
                setError("");
              }}
            >
              <UserRound size={19} />
              <span>Anggota</span>
            </button>

            <button
              type="button"
              className={`role-option ${selectedRole === "admin" ? "active" : ""}`}
              onClick={() => {
                setSelectedRole("admin");
                setError("");
              }}
            >
              <ShieldCheck size={19} />
              <span>Pengelola</span>
            </button>
          </div>

          <form onSubmit={handleLogin}>
            <div className="login-field">
              <label htmlFor="email">Alamat Email</label>

              <div className="login-input-wrap">
                <Mail size={19} />

                <input
                  id="email"
                  type="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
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
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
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
              {loading ? "Memproses..." : "Masuk ke Bookly"}
            </button>
          </form>

          <p className="register-login-link">
            Belum memiliki akun? <Link to="/register">Daftar sekarang</Link>
          </p>

          <p className="login-security">
            <LockKeyhole size={15} />
            Akses akun dilindungi oleh autentikasi sistem.
          </p>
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

export default Login;

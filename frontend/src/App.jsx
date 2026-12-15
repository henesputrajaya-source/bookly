
import { lazy, Suspense } from "react";
import "./App.css";
import "./styles/theme.css";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";

// ==========================================
// LAZY LOADING HALAMAN
// ==========================================
const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Admin = lazy(() => import("./pages/Admin"));

const MemberLayout = lazy(
  () => import("./layouts/MemberLayout")
);

const MemberDashboard = lazy(
  () => import("./pages/member/MemberDashboard")
);

const MemberSchedule = lazy(
  () => import("./pages/member/MemberSchedule")
);

const MemberAnnouncementPage = lazy(
  () => import("./pages/member/MemberAnnouncementPage")
);

const MemberCatalog = lazy(
  () => import("./pages/member/MemberCatalog")
);

const MemberLoans = lazy(
  () => import("./pages/member/MemberLoans")
);

const AnnouncementDetail = lazy(
  () => import("./pages/AnnouncementDetail")
);

const Profile = lazy(() => import("./pages/Profile.jsx"));

// ==========================================
// LOADING FALLBACK
// ==========================================
function PageLoading() {
  return (
    <div
      style={{
        minHeight: "60vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#64748b",
        fontSize: "14px",
        fontWeight: 500,
      }}
    >
      Memuat halaman Bookly...
    </div>
  );
}

// ==========================================
// APPLICATION
// ==========================================
function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoading />}>
        <Routes>
          {/* HALAMAN PUBLIK */}
          <Route path="/" element={<Home />} />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          <Route
            path="/pengumuman/:id"
            element={<AnnouncementDetail />}
          />

          {/* HALAMAN ANGGOTA */}
          <Route
            path="/anggota"
            element={
              <ProtectedRoute allowedRole="member">
                <MemberLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<MemberDashboard />} />

            <Route
              path="jadwal"
              element={<MemberSchedule />}
            />

            <Route
              path="pengumuman"
              element={<MemberAnnouncementPage />}
            />

            <Route
              path="katalog"
              element={<MemberCatalog />}
            />

            <Route
              path="peminjaman"
              element={<MemberLoans />}
            />

            <Route
              path="profil"
              element={<Profile />}
            />

            <Route
              path="*"
              element={<Navigate to="/anggota" replace />}
            />
          </Route>

          {/* HALAMAN ADMIN */}
          <Route
            path="/pengelola"
            element={
              <ProtectedRoute allowedRole="admin">
                <Admin />
              </ProtectedRoute>
            }
          />

          {/* HALAMAN TIDAK DITEMUKAN */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;

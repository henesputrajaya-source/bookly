
import "./App.css";
import "./styles/theme.css";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Admin from "./pages/Admin";

import ProtectedRoute from "./components/ProtectedRoute";
import MemberLayout from "./layouts/MemberLayout";

import MemberDashboard from "./pages/member/MemberDashboard";
import MemberSchedule from "./pages/member/MemberSchedule";
import MemberAnnouncementPage from "./pages/member/MemberAnnouncementPage";
import MemberCatalog from "./pages/member/MemberCatalog";
import MemberLoans from "./pages/member/MemberLoans";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* HALAMAN PUBLIK */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />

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
    </BrowserRouter>
  );
}

export default App;

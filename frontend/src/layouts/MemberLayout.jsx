
import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  CalendarDays,
  Megaphone,
  Library,
  BookMarked,
  UserRound,
} from "lucide-react";

import AppShell from "../components/AppShell";
import api from "../services/api";
import { getStoredUser, clearSession } from "../utils/session";
import { getErrorMessage } from "../utils/errors";

function MemberLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [user] = useState(() => getStoredUser());

  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);

  // Mengambil notifikasi dari backend
  const fetchNotifications = useCallback(async () => {
    try {
      const response = await api.get("/notifications");

      const data = response.data?.data;

      setNotifications(
        Array.isArray(data?.notifications)
          ? data.notifications
          : []
      );

      setNotificationCount(
        Number(data?.unread_count) || 0
      );
    } catch (error) {
      console.error(
        getErrorMessage(error, "Gagal mengambil notifikasi.")
      );
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications, location.pathname]);

  // Tandai satu notifikasi sudah dibaca
  const handleMarkRead = async (notificationId) => {
    try {
      await api.patch(
        `/notifications/${notificationId}/read`
      );

      await fetchNotifications();
    } catch (error) {
      console.error(
        getErrorMessage(error, "Gagal memperbarui notifikasi.")
      );
    }
  };

  // Tandai seluruh notifikasi sudah dibaca
  const handleMarkAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");

      await fetchNotifications();
    } catch (error) {
      console.error(
        getErrorMessage(error, "Gagal menandai semua notifikasi.")
      );
    }
  };

  // Hapus satu notifikasi
  const handleDeleteNotification = async (notificationId) => {
    try {
      await api.delete(`/notifications/${notificationId}`);

      await fetchNotifications();
    } catch (error) {
      console.error(
        getErrorMessage(error, "Gagal menghapus notifikasi.")
      );
    }
  };

  // Klik notifikasi: tandai dibaca lalu buka halaman tujuan
  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.is_read) {
        await api.patch(
          `/notifications/${notification.id}/read`
        );
      }

      await fetchNotifications();

      navigate(
        notification.link || "/anggota/peminjaman"
      );
    } catch (error) {
      console.error(
        getErrorMessage(error, "Gagal membuka notifikasi.")
      );
    }
  };

  const navItems = [
    {
      id: "dashboard",
      label: "Beranda",
      icon: LayoutDashboard,
      to: "/anggota",
      end: true,
    },
    {
      id: "jadwal",
      label: "Jadwal Petugas",
      icon: CalendarDays,
      to: "/anggota/jadwal",
    },
    {
      id: "pengumuman",
      label: "Pengumuman",
      icon: Megaphone,
      to: "/anggota/pengumuman",
    },
    {
      id: "katalog",
      label: "Katalog Buku",
      icon: Library,
      to: "/anggota/katalog",
    },
    {
      id: "peminjaman",
      label: "Peminjaman Saya",
      icon: BookMarked,
      to: "/anggota/peminjaman",
    },
    {
      id: "profil",
      label: "Profil Saya",
      icon: UserRound,
      to: "/anggota/profil",
    },
  ].map((item) => ({
    ...item,
    active: item.end
      ? location.pathname === item.to
      : location.pathname.startsWith(item.to),
  }));

  const handleLogout = () => {
    clearSession();
    navigate("/login", { replace: true });
  };

  return (
    <AppShell
      variant="member"
      user={user}
      roleLabel="Anggota Perpustakaan"
      navItems={navItems}
      bell={{
        count: notificationCount,
        label: `${notificationCount} notifikasi belum dibaca`,
        notifications,
        onNotificationClick: handleNotificationClick,
        onMarkRead: handleMarkRead,
        onMarkAllRead: handleMarkAllRead,
        onDelete: handleDeleteNotification,
        onRefresh: fetchNotifications,
      }}
      onLogout={handleLogout}
    >
      <Outlet />
    </AppShell>
  );
}

export default MemberLayout;

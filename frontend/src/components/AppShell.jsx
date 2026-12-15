
import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Search,
  Bell,
  LogOut,
  CheckCheck,
  Trash2,
  ExternalLink,
  RefreshCw,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";

import { BRAND_NAME, SCHOOL_NAME, LOGO_URL } from "../config/brand";
import { getInitials } from "../utils/format";
import { getStoredUser } from "../utils/session";

function Emblem() {
  const [failed, setFailed] = useState(false);

  return (
    <span className="sx-emblem" aria-hidden="true">
      {failed ? (
        <BookOpen size={26} />
      ) : (
        <img src={LOGO_URL} alt="" onError={() => setFailed(true)} />
      )}
    </span>
  );
}


const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const API_ORIGIN = new URL(API_BASE, window.location.origin).origin;

function UserAvatar({ user }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [user?.profile_photo]);

  const photoUrl = user?.profile_photo
    ? `${API_ORIGIN}${user.profile_photo}`
    : "";

  return (
    <span className="sx-avatar">
      {photoUrl && !failed ? (
        <img
          src={photoUrl}
          alt={`Foto profil ${user?.full_name || "Pengguna"}`}
          onError={() => setFailed(true)}
        />
      ) : (
        getInitials(user?.full_name)
      )}
    </span>
  );
}


function formatNotificationDate(dateValue) {
  if (!dateValue) return "";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function NotificationDropdown({ bell, onClose }) {
  const notifications = bell.notifications || [];

  return (
    <div
      className="sx-notification-dropdown"
      role="dialog"
      aria-label="Daftar notifikasi"
    >
      <div className="sx-notification-header">
        <div>
          <strong>Notifikasi</strong>
          <small>
            {bell.count} belum dibaca
          </small>
        </div>

        <button
          type="button"
          className="sx-notification-close"
          onClick={onClose}
          aria-label="Tutup notifikasi"
        >
          <X size={17} />
        </button>
      </div>

      {notifications.length > 0 && (
        <div className="sx-notification-toolbar">
          <button
            type="button"
            onClick={bell.onRefresh}
            title="Muat ulang notifikasi"
          >
            <RefreshCw size={14} />
            Muat ulang
          </button>

          {bell.count > 0 && (
            <button
              type="button"
              onClick={bell.onMarkAllRead}
            >
              <CheckCheck size={14} />
              Tandai semua dibaca
            </button>
          )}
        </div>
      )}

      <div className="sx-notification-list">
        {notifications.length === 0 ? (
          <div className="sx-notification-empty">
            <Bell size={28} />
            <strong>Belum ada notifikasi</strong>
            <span>Notifikasi terbaru akan muncul di sini.</span>
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification.id}
              className={`sx-notification-item ${notification.is_read ? "is-read" : "is-unread"
                }`}
            >
              <button
                type="button"
                className="sx-notification-content"
                onClick={() => {
                  bell.onNotificationClick?.(notification);
                  onClose();
                }}
              >
                <span className="sx-notification-title">
                  {!notification.is_read && (
                    <span className="sx-notification-dot" />
                  )}

                  {notification.title}
                </span>

                <span className="sx-notification-message">
                  {notification.message}
                </span>

                <span className="sx-notification-date">
                  {formatNotificationDate(notification.created_at)}
                </span>
              </button>

              <div className="sx-notification-actions">
                {!notification.is_read && (
                  <button
                    type="button"
                    title="Tandai sudah dibaca"
                    aria-label="Tandai sudah dibaca"
                    onClick={() =>
                      bell.onMarkRead?.(notification.id)
                    }
                  >
                    <CheckCheck size={15} />
                  </button>
                )}

                <button
                  type="button"
                  title="Hapus notifikasi"
                  aria-label="Hapus notifikasi"
                  onClick={() =>
                    bell.onDelete?.(notification.id)
                  }
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="sx-notification-footer">
        <span>Bookly · SMA Babussalam</span>
        <ExternalLink size={13} />
      </div>
    </div>
  );
}

function AppShell({
  variant,
  user,
  roleLabel,
  navItems,
  search,
  bell,
  onLogout,
  children,
}) {
  const isAdmin = variant === "admin";

  const [currentUser, setCurrentUser] = useState(user);

  useEffect(() => {
    setCurrentUser(user);
  }, [user]);

  useEffect(() => {
    const handleUserUpdate = () => {
      setCurrentUser(getStoredUser());
    };

    window.addEventListener("bookly:user-updated", handleUserUpdate);

    return () => {
      window.removeEventListener("bookly:user-updated", handleUserUpdate);
    };
  }, []);

  const [notificationOpen, setNotificationOpen] = useState(false);
  const notificationRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setNotificationOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div className={`sx-root sx-${variant}`}>
      <header className="sx-header">
        <div className="sx-top">
          <div className="sx-brand">
            <Emblem />

            <div className="sx-brand-text">
              <strong>
                {BRAND_NAME}
                {isAdmin && <br />} {SCHOOL_NAME}
              </strong>

              {isAdmin ? (
                <span className="sx-panel-pill">
                  PANEL PENGELOLA
                </span>
              ) : (
                <span className="sx-brand-sub">
                  Sistem Informasi Perpustakaan Berbasis Website
                </span>
              )}
            </div>
          </div>

          {search && (
            <form
              className="sx-search"
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                search.onSubmit?.();
              }}
            >
              <Search size={17} />

              <input
                type="search"
                placeholder={search.placeholder}
                value={search.value}
                onChange={(event) =>
                  search.onChange(event.target.value)
                }
                aria-label={search.placeholder}
              />
            </form>
          )}

          <div className="sx-actions">
            {bell && (
              <div
                className="sx-notification-wrapper"
                ref={notificationRef}
              >
                <button
                  type="button"
                  className="sx-bell"
                  onClick={() =>
                    setNotificationOpen((previous) => !previous)
                  }
                  aria-label={bell.label}
                  title={bell.label}
                  aria-expanded={notificationOpen}
                  aria-haspopup="dialog"
                >
                  <Bell size={20} />

                  {bell.count > 0 && (
                    <span className="sx-bell-badge">
                      {bell.count > 9 ? "9+" : bell.count}
                    </span>
                  )}
                </button>

                {notificationOpen && (
                  <NotificationDropdown
                    bell={bell}
                    onClose={() => setNotificationOpen(false)}
                  />
                )}
              </div>
            )}

            <div className="sx-user">
             <UserAvatar user={currentUser} />

              <span className="sx-user-text">
                <strong>
                  {currentUser?.full_name ?? "Pengguna"}
                </strong>
                <small>{roleLabel}</small>
              </span>
            </div>

            <button
              type="button"
              className="sx-logout"
              onClick={onLogout}
            >
              <LogOut size={16} />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        <nav className="sx-nav" aria-label="Navigasi utama">
          <div className="sx-nav-inner">
            {navItems.map((item) => {
              const Icon = item.icon;

              const content = (
                <>
                  {Icon && <Icon size={16} />}
                  <span>{item.label}</span>

                  {item.badge > 0 && (
                    <span className="sx-nav-badge">
                      {item.badge}
                    </span>
                  )}
                </>
              );

              const className = `sx-nav-item${item.active ? " active" : ""
                }`;

              return item.to ? (
                <NavLink
                  key={item.id}
                  to={item.to}
                  end={item.end ?? false}
                  className={({ isActive }) =>
                    `sx-nav-item${isActive ? " active" : ""}`
                  }
                >
                  {content}
                </NavLink>
              ) : item.href ? (
                <a
                  key={item.id}
                  href={item.href}
                  className={className}
                  onClick={item.onSelect}
                  aria-current={item.active ? "page" : undefined}
                >
                  {content}
                </a>
              ) : (
                <button
                  key={item.id}
                  type="button"
                  className={className}
                  onClick={item.onSelect}
                  aria-current={item.active ? "page" : undefined}
                >
                  {content}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {children}
    </div>
  );
}

export default AppShell;


import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Megaphone,
  BookOpen,
} from "lucide-react";

import api from "../services/api";

function AnnouncementDetail() {
  const { id } = useParams();

  const [announcement, setAnnouncement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchAnnouncement = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/announcements/${id}`);

        if (isMounted) {
          setAnnouncement(response.data?.data || null);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.status === 404
              ? "Pengumuman tidak ditemukan atau sudah tidak tersedia."
              : "Pengumuman belum dapat dimuat. Silakan coba kembali."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchAnnouncement();

    return () => {
      isMounted = false;
    };
  }, [id]);

  return (
    <div className="announcement-detail-page">
      <header className="announcement-detail-header">
        <Link to="/" className="announcement-detail-brand">
          <BookOpen size={25} />
          <span>Bookly.</span>
        </Link>

        <Link to="/" className="announcement-back-link">
          <ArrowLeft size={17} />
          Kembali ke Beranda
        </Link>
      </header>

      <main className="announcement-detail-main">
        {loading ? (
          <div className="announcement-detail-state">
            Memuat pengumuman...
          </div>
        ) : error ? (
          <div className="announcement-detail-state">
            <Megaphone size={30} />
            <h2>Pengumuman Tidak Tersedia</h2>
            <p>{error}</p>
            <Link to="/" className="announcement-back-button">
              Kembali ke Beranda
            </Link>
          </div>
        ) : announcement ? (
          <article className="announcement-detail-card">
            <div className="announcement-detail-label">
              <Megaphone size={16} />
              INFORMASI PERPUSTAKAAN
            </div>

            <h1>{announcement.title}</h1>

            <div className="announcement-detail-meta">
              <span>
                <CalendarDays size={16} />
                {announcement.published_at
                  ? new Date(
                      announcement.published_at
                    ).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "-"}
              </span>

              <span>
                Oleh{" "}
                {announcement.creator_name ||
                  "Pengelola Perpustakaan"}
              </span>
            </div>

            <div className="announcement-detail-content">
              {announcement.content}
            </div>

            <Link to="/" className="announcement-back-button">
              <ArrowLeft size={17} />
              Kembali ke Beranda
            </Link>
          </article>
        ) : null}
      </main>

      <footer className="announcement-detail-footer">
        <strong>Bookly.</strong>
        <span>
          Sistem Informasi Pengelolaan Perpustakaan SMA Babussalam
        </span>
      </footer>
    </div>
  );
}

export default AnnouncementDetail;

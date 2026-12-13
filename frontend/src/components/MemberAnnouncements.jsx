
import { useEffect, useState } from "react";
import { Megaphone, CalendarDays, RefreshCw } from "lucide-react";
import api from "../services/api";

function MemberAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchAnnouncements = async () => {
      try {
        const response = await api.get("/announcements");

        if (active) {
          setAnnouncements(
            Array.isArray(response.data?.data)
              ? response.data.data
              : []
          );
        }
      } catch {
        if (active) {
          setError("Pengumuman belum dapat dimuat.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchAnnouncements();

    return () => {
      active = false;
    };
  }, []);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <section className="member-section" id="pengumuman">
      <div className="member-section-heading">
        <div>
          <span className="member-eyebrow">
            INFORMASI PERPUSTAKAAN
          </span>
          <h2>Pengumuman Terbaru</h2>
          <p>
            Informasi dan pemberitahuan terbaru dari perpustakaan.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="member-empty">
          <RefreshCw size={28} className="member-loading-icon" />
          <h3>Memuat pengumuman...</h3>
        </div>
      ) : error ? (
        <div className="member-empty">
          <Megaphone size={30} />
          <h3>{error}</h3>
        </div>
      ) : announcements.length === 0 ? (
        <div className="member-empty">
          <Megaphone size={30} />
          <h3>Belum ada pengumuman</h3>
          <p>Informasi terbaru akan ditampilkan di sini.</p>
        </div>
      ) : (
        <div className="member-announcements-list">
          {announcements.map((item) => (
            <article
              className="member-announcement-card"
              key={item.id}
            >
              <div className="member-announcement-icon">
                <Megaphone size={21} />
              </div>

              <div className="member-announcement-content">
                <span className="member-announcement-date">
                  <CalendarDays size={14} />
                  {formatDate(item.published_at)}
                </span>

                <h3>{item.title}</h3>
                <p>{item.content}</p>

                <small>
                  Oleh {item.creator_name || "Pengelola Perpustakaan"}
                </small>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default MemberAnnouncements;

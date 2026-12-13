
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Megaphone,
  ArrowRight,
  CalendarDays,
} from "lucide-react";

import api from "../services/api";

function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchAnnouncements = async () => {
      try {
        const response = await api.get("/announcements");

        if (isMounted) {
          const data = response.data?.data;
          setAnnouncements(Array.isArray(data) ? data.slice(0, 3) : []);
        }
      } catch (err) {
        if (isMounted) {
          setError("Pengumuman belum dapat dimuat.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchAnnouncements();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="announcements-section" id="pengumuman">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">
            <Megaphone size={15} />
            LIBRARY ANNOUNCEMENTS
          </span>

          <h2>Informasi Terbaru Perpustakaan.</h2>

          <p>
            Simak informasi dan pemberitahuan terbaru
            dari perpustakaan SMA Babussalam.
          </p>
        </div>
      </div>

      {loading ? (
        <p className="announcements-message">
          Memuat pengumuman...
        </p>
      ) : error ? (
        <p className="announcements-message">{error}</p>
      ) : announcements.length === 0 ? (
        <p className="announcements-message">
          Belum ada pengumuman terbaru.
        </p>
      ) : (
        <div className="announcements-grid">
          {announcements.map((item) => (
            <article className="announcement-card" key={item.id}>
              <div className="announcement-card-icon">
                <Megaphone size={21} />
              </div>

              <div className="announcement-card-content">
                <span className="announcement-date">
                  <CalendarDays size={14} />

                  {item.published_at
                    ? new Date(item.published_at).toLocaleDateString(
                        "id-ID",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        }
                      )
                    : "-"}
                </span>

                <h3>{item.title}</h3>

                <p>{item.content}</p>

                <span className="announcement-author">
                  Oleh {item.creator_name || "Pengelola Perpustakaan"}
                </span>

                <Link
                  to={`/pengumuman/${item.id}`}
                  className="announcement-read-more"
                >
                  Baca selengkapnya
                  <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default Announcements;

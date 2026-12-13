import { useEffect, useState } from "react";
import { CalendarDays, Megaphone, TriangleAlert, RefreshCw } from "lucide-react";
import api from "../services/api";
import { formatTime, getInitials, todayISO } from "../utils/format";

const STATUS = {
  scheduled: { label: "Terjadwal", tone: "muted" },
  completed: { label: "Selesai", tone: "muted" },
  absent: { label: "Tidak Hadir", tone: "danger" },
  replaced: { label: "Digantikan", tone: "warning" },
};

const minutesNow = () => {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
};

const toMinutes = (time) => {
  const [hour, minute] = String(time).split(":").map(Number);
  return hour * 60 + minute;
};

/**
 * Jadwal petugas hari ini dari GET /staff-schedules/date/:date (publik).
 * `announcement` (opsional) menampilkan pengumuman terbaru di bawah jadwal.
 */
function TodaySchedule({ announcement = null }) {
  const [schedules, setSchedules] = useState([]);
  const [now] = useState(minutesNow);
  const [today] = useState(() => new Date());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api
      .get(`/staff-schedules/date/${todayISO()}`)
      .then((response) => {
        if (active) setSchedules(response.data?.data ?? []);
      })
      .catch(() => {
        if (active) setError("Jadwal petugas belum dapat dimuat.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const exceptions = schedules.filter(
    (item) => item.status === "absent" || item.status === "replaced"
  );

  const dateLabel = today.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="ov-schedule">
      <div className="ov-schedule-date">
        <CalendarDays size={16} />
        Jadwal Petugas • {dateLabel}
      </div>

      {loading && (
        <div className="ov-state">
          <RefreshCw size={18} className="ov-spin" /> Memuat jadwal...
        </div>
      )}

      {!loading && error && <div className="ov-state ov-state-error">{error}</div>}

      {!loading && !error && schedules.length === 0 && (
        <div className="ov-state">Tidak ada jadwal petugas hari ini.</div>
      )}

      {!loading && !error && schedules.length > 0 && (
        <ul className="ov-shifts">
          {schedules.map((item) => {
            const onDuty =
              item.status === "scheduled" &&
              now >= toMinutes(item.start_time) &&
              now < toMinutes(item.end_time);

            const meta = onDuty
              ? { label: "Aktif Bertugas", tone: "success" }
              : STATUS[item.status] ?? STATUS.scheduled;

            return (
              <li key={item.id} className="ov-shift">
                <div className="ov-shift-time">
                  <strong>
                    {formatTime(item.start_time)}–{formatTime(item.end_time)}
                  </strong>
                </div>

                <span className="ov-avatar">{getInitials(item.staff_name)}</span>

                <div className="ov-shift-person">
                  <strong>{item.staff_name}</strong>
                  <small>{item.position}</small>
                </div>

                <span className={`ov-badge ov-badge-${meta.tone}`}>
                  {meta.label}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {exceptions.map((item) => (
        <div key={`ex-${item.id}`} className="ov-notice ov-notice-warning">
          <TriangleAlert size={16} />
          <span>
            <strong>
              {item.status === "absent" ? "Ketidakhadiran" : "Penggantian"}:
            </strong>{" "}
            {item.staff_name} ({formatTime(item.start_time)}–
            {formatTime(item.end_time)})
            {item.notes ? ` — ${item.notes}` : ""}
          </span>
        </div>
      ))}

      {announcement && (
        <div className="ov-notice">
          <Megaphone size={16} />
          <span>
            <strong>{announcement.title}:</strong>{" "}
            {announcement.content.length > 160
              ? `${announcement.content.slice(0, 160)}…`
              : announcement.content}
          </span>
        </div>
      )}
    </div>
  );
}

export default TodaySchedule;

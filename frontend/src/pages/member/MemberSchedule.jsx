
import TodaySchedule from "../../components/TodaySchedule";

function MemberSchedule() {
  return (
    <main className="member-content">
      <section className="member-section" id="jadwal">
        <div className="member-section-heading">
          <div>
            <span className="member-eyebrow">
              INFORMASI LAYANAN
            </span>

            <h2>Jadwal Petugas Perpustakaan</h2>

            <p>
              Lihat jadwal petugas yang melayani perpustakaan hari ini.
            </p>
          </div>
        </div>

        <TodaySchedule />
      </section>
    </main>
  );
}

export default MemberSchedule;


import { useEffect, useState } from "react";
import { CheckCircle2, X } from "lucide-react";

import api from "../../services/api";
import MemberOverview from "../../components/MemberOverview";
import { getStoredUser } from "../../utils/session";
import { getErrorMessage } from "../../utils/errors";

function MemberDashboard() {
  const user = getStoredUser();

  const [books, setBooks] = useState([]);
  const [loans, setLoans] = useState([]);

  const [loadingBooks, setLoadingBooks] = useState(true);
  const [loadingLoans, setLoadingLoans] = useState(true);

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get("/books");

        if (Array.isArray(response.data?.data)) {
          setBooks(response.data.data);
        }
      } catch (error) {
        console.error(
          getErrorMessage(error, "Gagal mengambil data buku.")
        );
      } finally {
        setLoadingBooks(false);
      }

      try {
        const response = await api.get("/loans/my");
        const data = response.data?.data;

        if (Array.isArray(data?.loans)) {
          setLoans(data.loans);
        } else if (Array.isArray(data)) {
          setLoans(data);
        }
      } catch (error) {
        console.error(
          getErrorMessage(error, "Gagal mengambil riwayat peminjaman.")
        );
      } finally {
        setLoadingLoans(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <main className="member-content">
      {successMessage && (
        <div className="member-success-message">
          <CheckCircle2 size={20} />
          <span>{successMessage}</span>

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="Tutup pesan"
          >
            <X size={18} />
          </button>
        </div>
      )}

      <MemberOverview
        user={user}
        loans={loans}
        loadingLoans={loadingLoans}
        books={books}
        loadingBooks={loadingBooks}
      />
    </main>
  );
}

export default MemberDashboard;

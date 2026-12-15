
import { useEffect, useMemo, useState, lazy, Suspense } from "react";
import { useConfirm } from "../utils/confirm";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  ClipboardList,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Search,
  X,
  RotateCcw,
  Tags,
  LayoutDashboard,
  Users,
  CalendarDays,
  Megaphone,
  FileText,
  UserRound,
} from "lucide-react";

import api from "../services/api";
import AppShell from "../components/AppShell";
import AdminOverview from "../components/AdminOverview";

import { clearSession, getStoredUser } from "../utils/session";
import { getErrorMessage } from "../utils/errors";

// Lazy loading halaman manajemen
const BooksManagement = lazy(() => import("./BooksManagement"));
const CategoriesManagement = lazy(() => import("./CategoriesManagement"));
const UsersManagement = lazy(() => import("../components/UsersManagement"));
const StaffSchedulesManagement = lazy(
  () => import("../components/StaffSchedulesManagement")
);
const AnnouncementsManagement = lazy(
  () => import("../components/AnnouncementsManagement")
);
const Reports = lazy(() => import("./Reports"));
const Profile = lazy(() => import("./Profile"));

function AdminPageLoading() {
  return (
    <div className="admin-empty">
      Memuat halaman...
    </div>
  );
}

function Admin() {
  const confirm = useConfirm();

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const user = getStoredUser();
  const [headerSearch, setHeaderSearch] = useState("");

  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [processingId, setProcessingId] = useState(null);
  const [dueDate, setDueDate] = useState("");

  // State pengembalian buku
  const [returnSelections, setReturnSelections] = useState({});
  const [returnConditions, setReturnConditions] = useState({});

  // Mengambil seluruh data peminjaman
  const fetchLoans = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/loans");
      setLoans(response.data.data || []);
    } catch (err) {
      setError(
        getErrorMessage(err, "Gagal mengambil data peminjaman.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  // Filter dan pencarian
  const filteredLoans = useMemo(() => {
    return loans.filter((loan) => {
      const matchesFilter =
        filter === "all" || loan.status === filter;

      const keyword = search.toLowerCase();

      const matchesSearch =
        (loan.loan_code || "").toLowerCase().includes(keyword) ||
        (loan.member_name || "").toLowerCase().includes(keyword);

      return matchesFilter && matchesSearch;
    });
  }, [loans, filter, search]);

  // Statistik
  const pendingCount = loans.filter(
    (loan) => loan.status === "pending"
  ).length;

  const approvedCount = loans.filter(
    (loan) => loan.status === "approved"
  ).length;

  const borrowedCount = loans.filter(
    (loan) => loan.status === "borrowed"
  ).length;

  // Menyetujui atau menolak pengajuan
  const handleAction = async (loanId, action) => {
    const actionText =
      action === "approve" ? "menyetujui" : "menolak";

    const confirmed = await confirm({
      title:
        action === "approve" ? "Setujui pengajuan?" : "Tolak pengajuan?",
      message: `Apakah Anda yakin ingin ${actionText} pengajuan ini?`,
      confirmText: action === "approve" ? "Ya, setujui" : "Ya, tolak",
      tone: action === "approve" ? "primary" : "danger",
    });

    if (!confirmed) return;

    try {
      setProcessingId(loanId);
      setError("");
      setSuccess("");

      await api.patch(`/loans/${loanId}/${action}`);

      setSuccess(
        action === "approve"
          ? "Pengajuan berhasil disetujui."
          : "Pengajuan berhasil ditolak."
      );

      setSelectedLoan(null);
      await fetchLoans();
    } catch (err) {
      setError(
        getErrorMessage(err, `Gagal ${actionText} pengajuan.`)
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Menyerahkan buku kepada anggota
  const handleBorrow = async (loanId) => {
    if (!dueDate) {
      setError("Silakan tentukan tanggal jatuh tempo.");
      return;
    }

    try {
      setProcessingId(loanId);
      setError("");
      setSuccess("");

      await api.patch(`/loans/${loanId}/borrow`, {
        due_date: dueDate,
      });

      setSuccess("Buku berhasil diserahkan kepada anggota.");

      setSelectedLoan(null);
      setDueDate("");

      await fetchLoans();
    } catch (err) {
      setError(
        getErrorMessage(err, "Gagal memproses penyerahan buku.")
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Membuka detail peminjaman
  const openLoanDetail = (loan) => {
    setSelectedLoan(loan);
    setDueDate("");
    setError("");

    const selections = {};
    const conditions = {};

    loan.items?.forEach((item) => {
      const remaining =
        Number(item.quantity || 0) -
        Number(item.returned_quantity || 0);

      if (remaining > 0) {
        selections[item.id] = true;
        conditions[item.id] = "good";
      }
    });

    setReturnSelections(selections);
    setReturnConditions(conditions);
  };

  // Memilih buku untuk dikembalikan
  const toggleReturnSelection = (itemId) => {
    setReturnSelections((previous) => ({
      ...previous,
      [itemId]: !previous[itemId],
    }));
  };

  // Mengubah kondisi buku
  const changeReturnCondition = (itemId, condition) => {
    setReturnConditions((previous) => ({
      ...previous,
      [itemId]: condition,
    }));
  };

  // Memproses pengembalian buku
  const handleReturn = async (loan) => {
    const selectedItems = loan.items
      ?.filter((item) => {
        const remaining =
          Number(item.quantity || 0) -
          Number(item.returned_quantity || 0);

        return remaining > 0 && returnSelections[item.id];
      })
      .map((item) => {
        const remaining =
          Number(item.quantity || 0) -
          Number(item.returned_quantity || 0);

        return {
          loan_item_id: Number(item.id),
          quantity: remaining,
          condition: returnConditions[item.id] || "good",
        };
      });

    if (!selectedItems || selectedItems.length === 0) {
      setError("Pilih minimal satu buku yang akan dikembalikan.");
      return;
    }

    const confirmed = await confirm({
      title: "Proses pengembalian?",
      message:
        "Apakah Anda yakin ingin memproses pengembalian buku yang dipilih?",
      confirmText: "Ya, proses",
      tone: "primary",
    });

    if (!confirmed) return;

    try {
      setProcessingId(loan.id);
      setError("");
      setSuccess("");

      await api.patch(`/loans/${loan.id}/return`, {
        items: selectedItems,
      });

      setSuccess("Pengembalian buku berhasil diproses.");

      setSelectedLoan(null);
      setReturnSelections({});
      setReturnConditions({});

      await fetchLoans();
    } catch (err) {
      setError(
        getErrorMessage(err, "Gagal memproses pengembalian buku.")
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Logout
  const handleLogout = () => {
    clearSession();
    navigate("/login", { replace: true });
  };

  // Berpindah tab
  const goTo = (tab, status = "all") => {
    setActiveTab(tab);
    setError("");
    setSuccess("");

    if (tab === "loans") {
      setFilter(status);
      setSearch("");
      setHeaderSearch("");
    }
  };

  // Format tanggal
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Label status
  const statusLabel = (status) => {
    const labels = {
      pending: "Menunggu Persetujuan",
      approved: "Disetujui",
      rejected: "Ditolak",
      borrowed: "Sedang Dipinjam",
      returned: "Dikembalikan",
    };

    return labels[status] || status;
  };

  // Tanggal minimum jatuh tempo
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const minDueDate = [
    tomorrow.getFullYear(),
    String(tomorrow.getMonth() + 1).padStart(2, "0"),
    String(tomorrow.getDate()).padStart(2, "0"),
  ].join("-");

  return (
    <AppShell
      variant="admin"
      user={user}
      roleLabel="Pengelola"
      onLogout={handleLogout}
      search={{
        placeholder: "Cari transaksi: kode atau nama anggota...",
        value: headerSearch,
        onChange: setHeaderSearch,
        onSubmit: () => {
          setSearch(headerSearch);
          setFilter("all");
          setActiveTab("loans");
        },
      }}
      bell={{
        count: pendingCount,
        label: `${pendingCount} pengajuan menunggu persetujuan`,
        onClick: () => goTo("loans", "pending"),
      }}
      navItems={[
        {
          id: "dashboard",
          label: "Dashboard",
          icon: LayoutDashboard,
        },
        {
          id: "loans",
          label: "Peminjaman",
          icon: ClipboardList,
          badge: pendingCount,
        },
        {
          id: "books",
          label: "Kelola Buku",
          icon: BookOpen,
        },
        {
          id: "categories",
          label: "Kategori",
          icon: Tags,
        },
        {
          id: "users",
          label: "Kelola Anggota",
          icon: Users,
        },
        {
          id: "staff-schedules",
          label: "Jadwal Petugas",
          icon: CalendarDays,
        },
        {
          id: "announcements",
          label: "Pengumuman",
          icon: Megaphone,
        },
        {
          id: "reports",
          label: "Laporan",
          icon: FileText,
        },
        {
          id: "profile",
          label: "Profil Saya",
          icon: UserRound,
        },
      ].map((item) => ({
        ...item,
        active: activeTab === item.id,
        onSelect: () => goTo(item.id),
      }))}
    >
      <main className="admin-container">
        {error && (
          <div className="admin-alert admin-alert-error">
            {error}
          </div>
        )}

        {success && (
          <div className="admin-alert admin-alert-success">
            {success}
          </div>
        )}

        {/* DASHBOARD */}
        {activeTab === "dashboard" && (
          <AdminOverview
            user={user}
            loans={loans}
            loadingLoans={loading}
            processingId={processingId}
            onProcess={handleAction}
            onOpenLoan={(loan) => {
              openLoanDetail(loan);
              setActiveTab("loans");
            }}
            onGoTo={goTo}
          />
        )}

        {/* PEMINJAMAN */}
        {activeTab === "loans" && (
          <>
            <section className="admin-stats">
              <div className="admin-stat-card">
                <div className="admin-stat-icon">
                  <ClipboardList />
                </div>
                <div>
                  <span>Total Peminjaman</span>
                  <h2>{loans.length}</h2>
                </div>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon pending">
                  <Clock />
                </div>
                <div>
                  <span>Menunggu Persetujuan</span>
                  <h2>{pendingCount}</h2>
                </div>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon approved">
                  <CheckCircle />
                </div>
                <div>
                  <span>Disetujui</span>
                  <h2>{approvedCount}</h2>
                </div>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon borrowed">
                  <BookOpen />
                </div>
                <div>
                  <span>Sedang Dipinjam</span>
                  <h2>{borrowedCount}</h2>
                </div>
              </div>
            </section>

            <section className="admin-loans-section">
              <div className="admin-section-heading">
                <div>
                  <h2>Pengajuan Peminjaman</h2>
                  <p>
                    Daftar pengajuan peminjaman dari anggota
                    perpustakaan.
                  </p>
                </div>
              </div>

              <div className="admin-toolbar">
                <div className="admin-search">
                  <Search size={18} />
                  <input
                    type="text"
                    placeholder="Cari kode atau nama anggota..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="all">Semua Status</option>
                  <option value="pending">Menunggu</option>
                  <option value="approved">Disetujui</option>
                  <option value="rejected">Ditolak</option>
                  <option value="borrowed">Sedang Dipinjam</option>
                  <option value="returned">Dikembalikan</option>
                </select>
              </div>

              {loading ? (
                <div className="admin-empty">
                  Memuat data peminjaman...
                </div>
              ) : filteredLoans.length === 0 ? (
                <div className="admin-empty">
                  <ClipboardList size={36} />
                  <h3>Belum ada data peminjaman</h3>
                  <p>
                    Data pengajuan akan muncul di halaman ini.
                  </p>
                </div>
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Kode Peminjaman</th>
                        <th>Anggota</th>
                        <th>Jumlah Buku</th>
                        <th>Tanggal Pengajuan</th>
                        <th>Status</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredLoans.map((loan) => (
                        <tr key={loan.id}>
                          <td>
                            <strong>{loan.loan_code}</strong>
                          </td>
                          <td>{loan.member_name}</td>
                          <td>
                            {loan.items?.reduce(
                              (total, item) =>
                                total + Number(item.quantity || 0),
                              0
                            ) || 0}{" "}
                            buku
                          </td>
                          <td>{formatDate(loan.created_at)}</td>
                          <td>
                            <span
                              className={`admin-status status-${loan.status}`}
                            >
                              {statusLabel(loan.status)}
                            </span>
                          </td>
                          <td>
                            <button
                              className="admin-detail-button"
                              onClick={() => openLoanDetail(loan)}
                            >
                              <Eye size={16} />
                              Detail
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {/* HALAMAN MANAJEMEN - DIMUAT SAAT DIBUKA */}
        <Suspense fallback={<AdminPageLoading />}>
          {activeTab === "books" && <BooksManagement />}
          {activeTab === "categories" && <CategoriesManagement />}
          {activeTab === "users" && <UsersManagement />}
          {activeTab === "staff-schedules" && (
            <StaffSchedulesManagement />
          )}
          {activeTab === "announcements" && (
            <AnnouncementsManagement />
          )}
          {activeTab === "reports" && <Reports />}
          {activeTab === "profile" && <Profile />}
        </Suspense>
      </main>

      {/* MODAL DETAIL PEMINJAMAN */}
      {selectedLoan && (
        <div
          className="admin-modal-overlay"
          onClick={() => setSelectedLoan(null)}
        >
          <div
            className="admin-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div>
                <span>DETAIL PEMINJAMAN</span>
                <h2>{selectedLoan.loan_code}</h2>
              </div>

              <button
                onClick={() => setSelectedLoan(null)}
                className="admin-modal-close"
              >
                <X />
              </button>
            </div>

            <div className="admin-modal-body">
              <div className="admin-detail-info">
                <div>
                  <span>Nama Anggota</span>
                  <strong>{selectedLoan.member_name}</strong>
                </div>
                <div>
                  <span>Tanggal Pengajuan</span>
                  <strong>{formatDate(selectedLoan.created_at)}</strong>
                </div>
                <div>
                  <span>Status</span>
                  <strong>{statusLabel(selectedLoan.status)}</strong>
                </div>
                <div>
                  <span>Tanggal Jatuh Tempo</span>
                  <strong>{formatDate(selectedLoan.due_date)}</strong>
                </div>
              </div>

              <h3 className="admin-books-title">
                Buku yang Diajukan
              </h3>

              <div className="admin-detail-books">
                {selectedLoan.items?.map((item) => {
                  const remaining =
                    Number(item.quantity || 0) -
                    Number(item.returned_quantity || 0);

                  return (
                    <div className="admin-detail-book" key={item.id}>
                      <div>
                        <strong>{item.title}</strong>
                        <span>{item.quantity} eksemplar</span>
                      </div>
                      <span>
                        Dikembalikan: {item.returned_quantity || 0}
                      </span>

                      {selectedLoan.status === "borrowed" && (
                        <span className="admin-remaining">
                          Sisa pinjaman: {remaining}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="admin-notes">
                <span>Catatan Anggota</span>
                <p>{selectedLoan.notes || "Tidak ada catatan."}</p>
              </div>

              {/* FORM PENGEMBALIAN */}
              {selectedLoan.status === "borrowed" && (
                <div className="admin-return-section">
                  <h3>
                    <RotateCcw size={18} />
                    Proses Pengembalian Buku
                  </h3>

                  <p>
                    Pilih buku yang dikembalikan dan tentukan
                    kondisinya. Seluruh sisa pinjaman untuk
                    setiap buku yang dipilih akan diproses.
                  </p>

                  <div className="admin-return-list">
                    {selectedLoan.items?.map((item) => {
                      const remaining =
                        Number(item.quantity || 0) -
                        Number(item.returned_quantity || 0);

                      if (remaining <= 0) return null;

                      return (
                        <div
                          className="admin-return-item"
                          key={item.id}
                        >
                          <label className="admin-return-checkbox">
                            <input
                              type="checkbox"
                              checked={Boolean(returnSelections[item.id])}
                              onChange={() =>
                                toggleReturnSelection(item.id)
                              }
                            />
                            <span>
                              <strong>{item.title}</strong>
                              <small>
                                Sisa yang harus dikembalikan:{" "}
                                {remaining} eksemplar
                              </small>
                            </span>
                          </label>

                          {returnSelections[item.id] && (
                            <div className="admin-return-condition">
                              <label htmlFor={`condition-${item.id}`}>
                                Kondisi Buku
                              </label>
                              <select
                                id={`condition-${item.id}`}
                                value={returnConditions[item.id] || "good"}
                                onChange={(e) =>
                                  changeReturnCondition(
                                    item.id,
                                    e.target.value
                                  )
                                }
                              >
                                <option value="good">Baik</option>
                                <option value="damaged">Rusak</option>
                                <option value="lost">Hilang</option>
                              </select>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="admin-return-note">
                    <strong>Perhatian:</strong>
                    <ul>
                      <li>Buku baik akan menambah stok tersedia.</li>
                      <li>Buku rusak tidak menambah stok tersedia.</li>
                      <li>Buku hilang akan mengurangi stok total.</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* SETUJUI DAN TOLAK */}
            {selectedLoan.status === "pending" && (
              <div className="admin-modal-actions">
                <button
                  className="admin-reject-button"
                  disabled={processingId === selectedLoan.id}
                  onClick={() =>
                    handleAction(selectedLoan.id, "reject")
                  }
                >
                  <XCircle size={17} />
                  Tolak
                </button>

                <button
                  className="admin-approve-button"
                  disabled={processingId === selectedLoan.id}
                  onClick={() =>
                    handleAction(selectedLoan.id, "approve")
                  }
                >
                  <CheckCircle size={17} />
                  {processingId === selectedLoan.id
                    ? "Memproses..."
                    : "Setujui Pengajuan"}
                </button>
              </div>
            )}

            {/* PENYERAHAN BUKU */}
            {selectedLoan.status === "approved" && (
              <div className="admin-modal-actions admin-borrow-actions">
                <label htmlFor="due-date">
                  Tanggal Jatuh Tempo
                </label>
                <input
                  id="due-date"
                  type="date"
                  value={dueDate}
                  min={minDueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
                <button
                  className="admin-approve-button"
                  disabled={processingId === selectedLoan.id}
                  onClick={() => handleBorrow(selectedLoan.id)}
                >
                  <BookOpen size={17} />
                  {processingId === selectedLoan.id
                    ? "Memproses..."
                    : "Serahkan Buku"}
                </button>
              </div>
            )}

            {/* PENGEMBALIAN */}
            {selectedLoan.status === "borrowed" && (
              <div className="admin-modal-actions admin-return-actions">
                <button
                  className="admin-return-button"
                  disabled={processingId === selectedLoan.id}
                  onClick={() => handleReturn(selectedLoan)}
                >
                  <RotateCcw size={17} />
                  {processingId === selectedLoan.id
                    ? "Memproses..."
                    : "Proses Pengembalian"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default Admin;

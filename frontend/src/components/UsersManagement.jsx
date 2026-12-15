
import { useCallback, useEffect, useMemo, useState } from "react";
import { useConfirm } from "../utils/confirm";
import {
  Users,
  UserCheck,
  Search,
  Plus,
  Pencil,
  UserX,
  History,
  X,
  RefreshCw,
  Mail,
} from "lucide-react";
import api from "../services/api";
import { getErrorMessage } from "../utils/errors";

const initialForm = {
  full_name: "",
  email: "",
  password: "",
  student_number: "",
  class_name: "",
};

function UsersManagement() {
  const confirm = useConfirm();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const [historyUser, setHistoryUser] = useState(null);
  const [loanHistory, setLoanHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState("");

  // Mengambil data anggota
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users");
      const data = response.data?.data;

      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        getErrorMessage(err, "Gagal mengambil data anggota.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Pencarian anggota
  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return users.filter((user) => {
      return (
        (user.full_name || "").toLowerCase().includes(keyword) ||
        (user.email || "").toLowerCase().includes(keyword) ||
        String(user.student_number || "").toLowerCase().includes(keyword) ||
        (user.class_name || "").toLowerCase().includes(keyword)
      );
    });
  }, [users, search]);

  const activeUsers = useMemo(
    () => users.filter((user) => user.is_active).length,
    [users]
  );

  // Mengubah nilai form
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormError("");
  };

  // Membuka modal tambah anggota
  const openCreateModal = () => {
    setEditingUser(null);
    setForm(initialForm);
    setFormError("");
    setError("");
    setModalOpen(true);
  };

  // Membuka modal edit anggota
  const openEditModal = (user) => {
    setEditingUser(user);

    setForm({
      full_name: user.full_name || "",
      email: user.email || "",
      password: "",
      student_number: user.student_number || "",
      class_name: user.class_name || "",
    });

    setFormError("");
    setError("");
    setModalOpen(true);
  };

  // Menutup modal
  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingUser(null);
    setForm(initialForm);
    setFormError("");
  };

  // Validasi form
  const validateForm = () => {
    const fullName = form.full_name.trim();
    const email = form.email.trim();
    const password = form.password;

    if (fullName.length < 3 || fullName.length > 100) {
      return "Nama lengkap harus terdiri dari 3–100 karakter.";
    }

    if (email.length > 150) {
      return "Email maksimal 150 karakter.";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      return "Format email tidak valid.";
    }

    if (!editingUser) {
      if (password.length < 8 || password.length > 72) {
        return "Password harus terdiri dari 8–72 karakter.";
      }
    }

    if (form.student_number.trim().length > 30) {
      return "Nomor induk maksimal 30 karakter.";
    }

    if (form.class_name.trim().length > 50) {
      return "Nama kelas maksimal 50 karakter.";
    }

    return "";
  };

  // Menyimpan anggota
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    try {
      setSaving(true);
      setFormError("");
      setError("");
      setSuccess("");

      const payload = {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        student_number: form.student_number.trim() || null,
        class_name: form.class_name.trim() || null,
      };

      if (editingUser) {
        await api.put(`/users/${editingUser.id}`, payload);
        setSuccess("Data anggota berhasil diperbarui.");
      } else {
        await api.post("/users", {
          ...payload,
          password: form.password,
        });

        setSuccess("Anggota baru berhasil ditambahkan.");
      }

      setModalOpen(false);
      setEditingUser(null);
      setForm(initialForm);

      await fetchUsers();
    } catch (err) {
      setFormError(
        getErrorMessage(err, "Gagal menyimpan data anggota.")
      );
    } finally {
      setSaving(false);
    }
  };

  // Mengaktifkan atau menonaktifkan akun
  const handleToggleStatus = async (user) => {
    if (updatingStatusId !== null || saving) return;

    const nextStatus = !user.is_active;

    const confirmed = await confirm({
      title: nextStatus ? "Aktifkan akun?" : "Nonaktifkan akun?",
      message: `Apakah kamu yakin ingin ${
        nextStatus ? "mengaktifkan" : "menonaktifkan"
      } akun ${user.full_name}?`,
      confirmText: nextStatus ? "Ya, aktifkan" : "Ya, nonaktifkan",
      tone: nextStatus ? "primary" : "danger",
    });

    if (!confirmed) return;

    try {
      setUpdatingStatusId(user.id);
      setError("");
      setSuccess("");

      await api.patch(`/users/${user.id}/status`, {
        is_active: nextStatus,
      });

      setSuccess(
        `Akun ${user.full_name} berhasil ${
          nextStatus ? "diaktifkan" : "dinonaktifkan"
        }.`
      );

      await fetchUsers();
    } catch (err) {
      setError(
        getErrorMessage(err, "Gagal mengubah status anggota.")
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  // Mengambil riwayat peminjaman
  const showLoanHistory = async (user) => {
    if (loadingHistory) return;

    setHistoryUser(user);
    setLoanHistory([]);
    setHistoryError("");
    setLoadingHistory(true);

    try {
      const response = await api.get(`/users/${user.id}/loans`);
      const data = response.data?.data;

      setLoanHistory(
        Array.isArray(data?.loans) ? data.loans : []
      );
    } catch (err) {
      setHistoryError(
        getErrorMessage(err, "Gagal mengambil riwayat peminjaman.")
      );
    } finally {
      setLoadingHistory(false);
    }
  };

  // Menutup modal riwayat
  const closeHistory = () => {
    if (loadingHistory) return;

    setHistoryUser(null);
    setLoanHistory([]);
    setHistoryError("");
  };

  // Format tanggal
  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "-";

    return parsedDate.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="users-management">
      {/* HEADER */}
      <div className="users-management-heading">
        <div>
          <span className="users-eyebrow">
            PENGELOLAAN ANGGOTA
          </span>

          <h1>Manajemen Anggota</h1>

          <p>
            Kelola data dan status akun anggota perpustakaan SMA
            Babussalam.
          </p>
        </div>

        <button
          className="users-add-button"
          onClick={openCreateModal}
          disabled={saving || updatingStatusId !== null}
        >
          <Plus size={18} />
          Tambah Anggota
        </button>
      </div>

      {/* NOTIFIKASI */}
      {error && (
        <div className="users-alert users-alert-error">
          {error}
        </div>
      )}

      {success && (
        <div className="users-alert users-alert-success">
          {success}
        </div>
      )}

      {/* RINGKASAN */}
      <div className="users-summary">
        <div className="users-summary-icon">
          <Users size={24} />
        </div>

        <div className="users-summary-item">
          <span>Total Anggota</span>
          <h2>{users.length}</h2>
        </div>

        <div className="users-summary-icon active">
          <UserCheck size={24} />
        </div>

        <div className="users-summary-item">
          <span>Anggota Aktif</span>
          <h2>{activeUsers}</h2>
        </div>
      </div>

      {/* PENCARIAN */}
      <div className="users-toolbar">
        <div className="users-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Cari nama, email, nomor induk, atau kelas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          className="users-refresh-button"
          onClick={fetchUsers}
          disabled={loading || updatingStatusId !== null}
        >
          <RefreshCw size={17} />
          {loading ? "Memuat..." : "Perbarui"}
        </button>
      </div>

      {/* TABEL ANGGOTA */}
      {loading ? (
        <div className="users-empty">
          Memuat data anggota...
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="users-empty">
          <Users size={38} />

          <h3>Anggota tidak ditemukan</h3>

          <p>
            Coba kata kunci lain atau tambahkan anggota baru.
          </p>
        </div>
      ) : (
        <div className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>Informasi Anggota</th>
                <th>Nomor Induk</th>
                <th>Kelas</th>
                <th>Status</th>
                <th>Terdaftar</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="users-table-info">
                      <div className="users-avatar">
                        {user.full_name?.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <strong>{user.full_name}</strong>
                        <span>{user.email}</span>
                      </div>
                    </div>
                  </td>

                  <td>{user.student_number || "-"}</td>
                  <td>{user.class_name || "-"}</td>

                  <td>
                    <span
                      className={`users-status ${
                        user.is_active ? "active" : "inactive"
                      }`}
                    >
                      {user.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>

                  <td>{formatDate(user.created_at)}</td>

                  <td>
                    <div className="users-actions">
                      <button
                        className="users-edit-button"
                        title="Edit anggota"
                        onClick={() => openEditModal(user)}
                        disabled={updatingStatusId !== null}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className={
                          user.is_active
                            ? "users-deactivate-button"
                            : "users-activate-button"
                        }
                        title={
                          user.is_active
                            ? "Nonaktifkan akun"
                            : "Aktifkan akun"
                        }
                        onClick={() => handleToggleStatus(user)}
                        disabled={updatingStatusId !== null}
                      >
                        {updatingStatusId === user.id ? (
                          <RefreshCw size={16} />
                        ) : user.is_active ? (
                          <UserX size={16} />
                        ) : (
                          <UserCheck size={16} />
                        )}
                      </button>

                      <button
                        className="users-history-button"
                        title="Riwayat peminjaman"
                        onClick={() => showLoanHistory(user)}
                        disabled={loadingHistory}
                      >
                        <History size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="users-count">
        Menampilkan {filteredUsers.length} dari {users.length} anggota.
      </p>

      {/* MODAL TAMBAH DAN EDIT */}
      {modalOpen && (
        <div
          className="books-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="books-modal users-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="books-modal-header">
              <div>
                <span>FORMULIR ANGGOTA</span>

                <h2>
                  {editingUser ? "Edit Anggota" : "Tambah Anggota"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="books-form-grid">
                <div className="books-form-field full">
                  <label>Nama Lengkap *</label>

                  <input
                    name="full_name"
                    value={form.full_name}
                    onChange={handleChange}
                    minLength={3}
                    maxLength={100}
                    required
                    disabled={saving}
                    placeholder="Masukkan nama lengkap"
                  />
                </div>

                <div className="books-form-field full">
                  <label>Email *</label>

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    maxLength={150}
                    required
                    disabled={saving}
                    placeholder="nama@email.com"
                  />
                </div>

                {!editingUser && (
                  <div className="books-form-field full">
                    <label>Password *</label>

                    <input
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      minLength={8}
                      maxLength={72}
                      required
                      disabled={saving}
                      placeholder="Minimal 8 karakter"
                    />
                  </div>
                )}

                <div className="books-form-field">
                  <label>Nomor Induk</label>

                  <input
                    name="student_number"
                    value={form.student_number}
                    onChange={handleChange}
                    maxLength={30}
                    disabled={saving}
                    placeholder="Nomor induk siswa"
                  />
                </div>

                <div className="books-form-field">
                  <label>Kelas</label>

                  <input
                    name="class_name"
                    value={form.class_name}
                    onChange={handleChange}
                    maxLength={50}
                    disabled={saving}
                    placeholder="Contoh: XII IPA 1"
                  />
                </div>
              </div>

              {formError && (
                <div className="users-alert users-alert-error users-modal-error">
                  {formError}
                </div>
              )}

              <div className="books-form-actions">
                <button
                  type="button"
                  className="books-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="books-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Menyimpan..."
                    : editingUser
                      ? "Simpan Perubahan"
                      : "Tambah Anggota"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL RIWAYAT PEMINJAMAN */}
      {historyUser && (
        <div
          className="books-modal-overlay"
          onClick={closeHistory}
        >
          <div
            className="books-modal users-history-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="books-modal-header">
              <div>
                <span>AKTIVITAS ANGGOTA</span>
                <h2>Riwayat Peminjaman</h2>
              </div>

              <button
                type="button"
                onClick={closeHistory}
                disabled={loadingHistory}
              >
                <X />
              </button>
            </div>

            <div className="users-history-profile">
              <div className="users-avatar large">
                {historyUser.full_name?.charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>{historyUser.full_name}</strong>

                <span>
                  <Mail size={13} />
                  {historyUser.email}
                </span>
              </div>
            </div>

            {loadingHistory ? (
              <div className="users-empty">
                Memuat riwayat peminjaman...
              </div>
            ) : historyError ? (
              <div className="users-alert users-alert-error">
                {historyError}
              </div>
            ) : loanHistory.length === 0 ? (
              <div className="users-empty">
                <History size={34} />

                <h3>Belum ada peminjaman</h3>

                <p>
                  Anggota ini belum memiliki riwayat peminjaman.
                </p>
              </div>
            ) : (
              <div className="users-history-list">
                {loanHistory.map((loan) => (
                  <div
                    className="users-history-item"
                    key={loan.id}
                  >
                    <div className="users-history-item-top">
                      <strong>{loan.loan_code}</strong>
                      <span>{loan.status}</span>
                    </div>

                    <div className="users-history-details">
                      <div>
                        <span>Tanggal Pinjam</span>
                        <strong>{formatDate(loan.loan_date)}</strong>
                      </div>

                      <div>
                        <span>Jatuh Tempo</span>
                        <strong>{formatDate(loan.due_date)}</strong>
                      </div>

                      <div>
                        <span>Total Buku</span>
                        <strong>{loan.total_items} buku</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="books-form-actions">
              <button
                className="books-cancel-button"
                onClick={closeHistory}
                disabled={loadingHistory}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UsersManagement;

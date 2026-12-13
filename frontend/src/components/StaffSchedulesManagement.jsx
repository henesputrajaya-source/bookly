
import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    Users,
    Plus,
    Pencil,
    UserX,
    RefreshCw,
    Search,
    X,
    Clock,
    Trash2,
} from "lucide-react";
import api from "../services/api";
import { getErrorMessage } from "../utils/errors";
import { formatTime } from "../utils/format";

const todayISO = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const formatDate = (date) => {
    if (!date) return "-";

    const value =
        date instanceof Date
            ? date
            : new Date(`${String(date).slice(0, 10)}T00:00:00`);

    if (Number.isNaN(value.getTime())) return "-";

    return value.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const statusLabels = {
    scheduled: "Terjadwal",
    completed: "Selesai",
    absent: "Tidak Hadir",
    replaced: "Digantikan",
};

const initialStaffForm = {
    full_name: "",
    position: "",
    phone: "",
};

const initialScheduleForm = {
    staff_id: "",
    schedule_date: todayISO(),
    start_time: "08:00",
    end_time: "16:00",
    status: "scheduled",
    notes: "",
};

function StaffSchedulesManagement() {
    const [staff, setStaff] = useState([]);
    const [schedules, setSchedules] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [staffSearch, setStaffSearch] = useState("");
    const [scheduleSearch, setScheduleSearch] = useState("");

    const [staffModalOpen, setStaffModalOpen] = useState(false);
    const [editingStaff, setEditingStaff] = useState(null);
    const [staffForm, setStaffForm] = useState(initialStaffForm);

    const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState(null);
    const [scheduleForm, setScheduleForm] = useState(initialScheduleForm);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [staffResponse, scheduleResponse] = await Promise.all([
                api.get("/staff-schedules/staff"),
                api.get("/staff-schedules"),
            ]);

            setStaff(staffResponse.data?.data ?? []);
            setSchedules(scheduleResponse.data?.data ?? []);
        } catch (err) {
            setError(
                getErrorMessage(err, "Gagal mengambil data petugas dan jadwal.")
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const activeStaff = staff.filter((item) => item.is_active);
    const inactiveStaff = staff.length - activeStaff.length;

    const filteredStaff = useMemo(() => {
        const keyword = staffSearch.toLowerCase();

        return staff.filter((item) =>
            [item.full_name, item.position, item.phone]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(keyword))
        );
    }, [staff, staffSearch]);

    const filteredSchedules = useMemo(() => {
        const keyword = scheduleSearch.toLowerCase();

        return schedules.filter((item) =>
            [
                item.staff_name,
                item.position,
                item.schedule_date,
                statusLabels[item.status],
                item.notes,
            ]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(keyword))
        );
    }, [schedules, scheduleSearch]);

    const handleStaffChange = (e) => {
        const { name, value } = e.target;
        setStaffForm((previous) => ({ ...previous, [name]: value }));
    };

    const handleScheduleChange = (e) => {
        const { name, value } = e.target;
        setScheduleForm((previous) => ({ ...previous, [name]: value }));
    };

    const openCreateStaff = () => {
        setEditingStaff(null);
        setStaffForm(initialStaffForm);
        setError("");
        setStaffModalOpen(true);
    };

    const openEditStaff = (item) => {
        setEditingStaff(item);
        setStaffForm({
            full_name: item.full_name || "",
            position: item.position || "",
            phone: item.phone || "",
        });
        setError("");
        setStaffModalOpen(true);
    };

    const closeStaffModal = () => {
        if (saving) return;
        setStaffModalOpen(false);
        setEditingStaff(null);
        setStaffForm(initialStaffForm);
    };

    const submitStaff = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const payload = {
                full_name: staffForm.full_name.trim(),
                position: staffForm.position.trim(),
                phone: staffForm.phone.trim() || null,
            };

            if (editingStaff) {
                await api.put(`/staff-schedules/staff/${editingStaff.id}`, payload);
                setSuccess("Data petugas berhasil diperbarui.");
            } else {
                await api.post("/staff-schedules/staff", payload);
                setSuccess("Petugas berhasil ditambahkan.");
            }

            setStaffModalOpen(false);
            setEditingStaff(null);
            setStaffForm(initialStaffForm);
            await fetchData();
        } catch (err) {
            setError(getErrorMessage(err, "Gagal menyimpan data petugas."));
        } finally {
            setSaving(false);
        }
    };

    const deactivateStaff = async (item) => {
        const confirmed = window.confirm(
            `Nonaktifkan petugas ${item.full_name}? Petugas yang dinonaktifkan tidak dapat dipilih untuk jadwal baru.`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await api.patch(`/staff-schedules/staff/${item.id}/deactivate`);

            setSuccess(`Petugas ${item.full_name} berhasil dinonaktifkan.`);
            await fetchData();
        } catch (err) {
            setError(getErrorMessage(err, "Gagal menonaktifkan petugas."));
        }
    };

    const activateStaff = async (item) => {
        const confirmed = window.confirm(
            `Aktifkan kembali petugas ${item.full_name}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await api.patch(`/staff-schedules/staff/${item.id}/activate`);

            setSuccess(`Petugas ${item.full_name} berhasil diaktifkan kembali.`);
            await fetchData();
        } catch (err) {
            setError(getErrorMessage(err, "Gagal mengaktifkan petugas."));
        }
    };

    const openCreateSchedule = () => {
        setEditingSchedule(null);
        setScheduleForm(initialScheduleForm);
        setError("");
        setScheduleModalOpen(true);
    };

    const openEditSchedule = (item) => {
        setEditingSchedule(item);

        setScheduleForm({
            staff_id: String(item.staff_id),
            schedule_date:
                item.schedule_date instanceof Date
                    ? item.schedule_date.toISOString().slice(0, 10)
                    : String(item.schedule_date).slice(0, 10),
            start_time: String(item.start_time).slice(0, 5),
            end_time: String(item.end_time).slice(0, 5),
            status: item.status || "scheduled",
            notes: item.notes || "",
        });

        setError("");
        setScheduleModalOpen(true);
    };

    const closeScheduleModal = () => {
        if (saving) return;
        setScheduleModalOpen(false);
        setEditingSchedule(null);
        setScheduleForm(initialScheduleForm);
    };

    const submitSchedule = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const payload = {
                staff_id: Number(scheduleForm.staff_id),
                schedule_date: scheduleForm.schedule_date,
                start_time: scheduleForm.start_time,
                end_time: scheduleForm.end_time,
                status: scheduleForm.status,
                notes: scheduleForm.notes.trim() || null,
            };

            if (editingSchedule) {
                await api.put(
                    `/staff-schedules/${editingSchedule.id}`,
                    payload
                );
                setSuccess("Jadwal petugas berhasil diperbarui.");
            } else {
                await api.post("/staff-schedules", payload);
                setSuccess("Jadwal petugas berhasil ditambahkan.");
            }

            setScheduleModalOpen(false);
            setEditingSchedule(null);
            setScheduleForm(initialScheduleForm);
            await fetchData();
        } catch (err) {
            setError(getErrorMessage(err, "Gagal menyimpan jadwal petugas."));
        } finally {
            setSaving(false);
        }
    };

    const deleteSchedule = async (item) => {
        const confirmed = window.confirm(
            `Hapus jadwal ${item.staff_name} pada ${formatDate(item.schedule_date)}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await api.delete(`/staff-schedules/${item.id}`);

            setSuccess("Jadwal petugas berhasil dihapus.");
            await fetchData();
        } catch (err) {
            setError(getErrorMessage(err, "Gagal menghapus jadwal petugas."));
        }
    };

    return (
        <div className="users-management">
            <div className="users-management-heading">
                <div>
                    <span className="users-eyebrow">PENGELOLAAN PETUGAS</span>
                    <h1>Jadwal dan Petugas</h1>
                    <p>
                        Kelola data petugas perpustakaan dan jadwal bertugas SMA
                        Babussalam.
                    </p>
                </div>

                <div className="staff-heading-actions">
                    <button className="users-add-button" onClick={openCreateStaff}>
                        <Plus size={18} />
                        Tambah Petugas
                    </button>

                    <button
                        className="users-add-button"
                        onClick={openCreateSchedule}
                        disabled={activeStaff.length === 0}
                    >
                        <CalendarDays size={18} />
                        Tambah Jadwal
                    </button>
                </div>
            </div>

            {error && <div className="users-alert users-alert-error">{error}</div>}
            {success && (
                <div className="users-alert users-alert-success">{success}</div>
            )}

            <div className="users-summary">
                <div className="users-summary-icon">
                    <Users size={24} />
                </div>
                <div className="users-summary-item">
                    <span>Total Petugas</span>
                    <h2>{staff.length}</h2>
                </div>

                <div className="users-summary-icon active">
                    <Users size={24} />
                </div>
                <div className="users-summary-item">
                    <span>Petugas Aktif</span>
                    <h2>{activeStaff.length}</h2>
                </div>

                <div className="users-summary-icon">
                    <CalendarDays size={24} />
                </div>
                <div className="users-summary-item">
                    <span>Total Jadwal</span>
                    <h2>{schedules.length}</h2>
                </div>
            </div>

            <section className="staff-section">
                <div className="staff-section-heading">
                    <div>
                        <h2>Data Petugas</h2>
                        <p>{inactiveStaff} petugas nonaktif</p>
                    </div>

                    <button
                        className="users-refresh-button"
                        onClick={fetchData}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Perbarui
                    </button>
                </div>

                <div className="users-toolbar">
                    <div className="users-search">
                        <Search size={18} />
                        <input
                            value={staffSearch}
                            onChange={(e) => setStaffSearch(e.target.value)}
                            placeholder="Cari nama, jabatan, atau nomor telepon..."
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="users-empty">Memuat data petugas...</div>
                ) : filteredStaff.length === 0 ? (
                    <div className="users-empty">
                        <Users size={36} />
                        <h3>Petugas tidak ditemukan</h3>
                        <p>Tambahkan petugas atau ubah kata kunci pencarian.</p>
                    </div>
                ) : (
                    <div className="users-table-wrapper">
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>Nama Petugas</th>
                                    <th>Jabatan</th>
                                    <th>Telepon</th>
                                    <th>Status</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredStaff.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            <div className="users-table-info">
                                                <div className="users-avatar">
                                                    {item.full_name?.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <strong>{item.full_name}</strong>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{item.position}</td>
                                        <td>{item.phone || "-"}</td>
                                        <td>
                                            <span
                                                className={`users-status ${item.is_active ? "active" : "inactive"
                                                    }`}
                                            >
                                                {item.is_active ? "Aktif" : "Nonaktif"}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="users-actions">
                                                <button
                                                    className="users-edit-button"
                                                    title="Edit petugas"
                                                    onClick={() => openEditStaff(item)}
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                {item.is_active ? (
                                                    <button
                                                        className="users-deactivate-button"
                                                        title="Nonaktifkan petugas"
                                                        onClick={() => deactivateStaff(item)}
                                                    >
                                                        <UserX size={16} />
                                                    </button>
                                                ) : (
                                                    <button
                                                        className="users-activate-button"
                                                        title="Aktifkan petugas"
                                                        onClick={() => activateStaff(item)}
                                                    >
                                                        <RefreshCw size={16} />
                                                    </button>
                                                )}

                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <p className="users-count">
                    Menampilkan {filteredStaff.length} dari {staff.length} petugas.
                </p>
            </section>

            <section className="staff-section">
                <div className="staff-section-heading">
                    <div>
                        <h2>Daftar Jadwal</h2>
                        <p>Kelola waktu dan status bertugas setiap petugas.</p>
                    </div>
                </div>

                <div className="users-toolbar">
                    <div className="users-search">
                        <Search size={18} />
                        <input
                            value={scheduleSearch}
                            onChange={(e) => setScheduleSearch(e.target.value)}
                            placeholder="Cari nama petugas, tanggal, status, atau catatan..."
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="users-empty">Memuat jadwal...</div>
                ) : filteredSchedules.length === 0 ? (
                    <div className="users-empty">
                        <CalendarDays size={36} />
                        <h3>Jadwal tidak ditemukan</h3>
                        <p>Belum ada jadwal atau kata kunci tidak cocok.</p>
                    </div>
                ) : (
                    <div className="users-table-wrapper">
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>Petugas</th>
                                    <th>Tanggal</th>
                                    <th>Waktu</th>
                                    <th>Status</th>
                                    <th>Catatan</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredSchedules.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            <div className="users-table-info">
                                                <div className="users-avatar">
                                                    {item.staff_name?.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <strong>{item.staff_name}</strong>
                                                    <span>{item.position}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{formatDate(item.schedule_date)}</td>
                                        <td>
                                            <span className="staff-time">
                                                <Clock size={14} />
                                                {formatTime(item.start_time)}–{formatTime(item.end_time)}
                                            </span>
                                        </td>
                                        <td>
                                            <span
                                                className={`users-status staff-status-${item.status}`}
                                            >
                                                {statusLabels[item.status] || item.status}
                                            </span>
                                        </td>
                                        <td>{item.notes || "-"}</td>
                                        <td>
                                            <div className="users-actions">
                                                <button
                                                    className="users-edit-button"
                                                    title="Edit jadwal"
                                                    onClick={() => openEditSchedule(item)}
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    className="users-deactivate-button"
                                                    title="Hapus jadwal"
                                                    onClick={() => deleteSchedule(item)}
                                                >
                                                    <Trash2 size={16} />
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
                    Menampilkan {filteredSchedules.length} dari {schedules.length} jadwal.
                </p>
            </section>

            {staffModalOpen && (
                <div className="books-modal-overlay" onClick={closeStaffModal}>
                    <div
                        className="books-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="books-modal-header">
                            <div>
                                <span>FORMULIR PETUGAS</span>
                                <h2>{editingStaff ? "Edit Petugas" : "Tambah Petugas"}</h2>
                            </div>
                            <button type="button" onClick={closeStaffModal}>
                                <X />
                            </button>
                        </div>

                        <form onSubmit={submitStaff}>
                            <div className="books-form-grid">
                                <div className="books-form-field full">
                                    <label>Nama Lengkap *</label>
                                    <input
                                        name="full_name"
                                        value={staffForm.full_name}
                                        onChange={handleStaffChange}
                                        minLength={3}
                                        maxLength={150}
                                        required
                                        placeholder="Nama lengkap petugas"
                                    />
                                </div>

                                <div className="books-form-field full">
                                    <label>Jabatan *</label>
                                    <input
                                        name="position"
                                        value={staffForm.position}
                                        onChange={handleStaffChange}
                                        minLength={2}
                                        maxLength={100}
                                        required
                                        placeholder="Contoh: Pustakawan"
                                    />
                                </div>

                                <div className="books-form-field full">
                                    <label>Nomor Telepon</label>
                                    <input
                                        name="phone"
                                        value={staffForm.phone}
                                        onChange={handleStaffChange}
                                        maxLength={20}
                                        placeholder="Nomor telepon (opsional)"
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="users-alert users-alert-error users-modal-error">
                                    {error}
                                </div>
                            )}

                            <div className="books-form-actions">
                                <button
                                    type="button"
                                    className="books-cancel-button"
                                    onClick={closeStaffModal}
                                    disabled={saving}
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="books-save-button"
                                    disabled={saving}
                                >
                                    {saving ? "Menyimpan..." : "Simpan Petugas"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {scheduleModalOpen && (
                <div className="books-modal-overlay" onClick={closeScheduleModal}>
                    <div
                        className="books-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="books-modal-header">
                            <div>
                                <span>FORMULIR JADWAL</span>
                                <h2>{editingSchedule ? "Edit Jadwal" : "Tambah Jadwal"}</h2>
                            </div>
                            <button type="button" onClick={closeScheduleModal}>
                                <X />
                            </button>
                        </div>

                        <form onSubmit={submitSchedule}>
                            <div className="books-form-grid">
                                <div className="books-form-field full">
                                    <label>Petugas *</label>
                                    <select
                                        name="staff_id"
                                        value={scheduleForm.staff_id}
                                        onChange={handleScheduleChange}
                                        required
                                    >
                                        <option value="">Pilih petugas</option>
                                        {staff
                                            .filter(
                                                (item) =>
                                                    item.is_active ||
                                                    String(item.id) === scheduleForm.staff_id
                                            )
                                            .map((item) => (
                                                <option key={item.id} value={item.id}>
                                                    {item.full_name} — {item.position}
                                                    {!item.is_active ? " (Nonaktif)" : ""}
                                                </option>
                                            ))}
                                    </select>
                                </div>

                                <div className="books-form-field full">
                                    <label>Tanggal Bertugas *</label>
                                    <input
                                        type="date"
                                        name="schedule_date"
                                        value={scheduleForm.schedule_date}
                                        onChange={handleScheduleChange}
                                        required
                                    />
                                </div>

                                <div className="books-form-field">
                                    <label>Jam Mulai *</label>
                                    <input
                                        type="time"
                                        name="start_time"
                                        value={scheduleForm.start_time}
                                        onChange={handleScheduleChange}
                                        required
                                    />
                                </div>

                                <div className="books-form-field">
                                    <label>Jam Selesai *</label>
                                    <input
                                        type="time"
                                        name="end_time"
                                        value={scheduleForm.end_time}
                                        onChange={handleScheduleChange}
                                        required
                                    />
                                </div>

                                <div className="books-form-field full">
                                    <label>Status *</label>
                                    <select
                                        name="status"
                                        value={scheduleForm.status}
                                        onChange={handleScheduleChange}
                                        required
                                    >
                                        <option value="scheduled">Terjadwal</option>
                                        <option value="completed">Selesai</option>
                                        <option value="absent">Tidak Hadir</option>
                                        <option value="replaced">Digantikan</option>
                                    </select>
                                </div>

                                <div className="books-form-field full">
                                    <label>Catatan</label>
                                    <textarea
                                        name="notes"
                                        value={scheduleForm.notes}
                                        onChange={handleScheduleChange}
                                        maxLength={500}
                                        rows={3}
                                        placeholder="Catatan tambahan (opsional)"
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="users-alert users-alert-error users-modal-error">
                                    {error}
                                </div>
                            )}

                            <div className="books-form-actions">
                                <button
                                    type="button"
                                    className="books-cancel-button"
                                    onClick={closeScheduleModal}
                                    disabled={saving}
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="books-save-button"
                                    disabled={saving || activeStaff.length === 0}
                                >
                                    {saving ? "Menyimpan..." : "Simpan Jadwal"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default StaffSchedulesManagement;

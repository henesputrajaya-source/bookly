
import { useEffect, useRef, useState } from "react";
import {
  UserRound,
  Camera,
  Save,
  Mail,
  GraduationCap,
  Hash,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import {
  getProfile,
  updateProfile,
  updateProfilePhoto,
} from "../services/profile";

import { getStoredUser, setStoredUser } from "../utils/session";
import { getErrorMessage } from "../utils/errors";

import "./Profile.css";

const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const API_ORIGIN = new URL(API_BASE, window.location.origin).origin;

function Profile() {
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    student_number: "",
    class_name: "",
  });

  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [previewPhoto, setPreviewPhoto] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isMember = profile?.role === "member";

  useEffect(() => {
    loadProfile();
  }, []);

  useEffect(() => {
    if (!selectedPhoto) {
      setPreviewPhoto("");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedPhoto);
    setPreviewPhoto(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedPhoto]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getProfile();
      const data = response.data;

      setProfile(data);
      setForm({
        full_name: data.full_name || "",
        email: data.email || "",
        student_number: data.student_number || "",
        class_name: data.class_name || "",
      });

      setStoredUser({
        ...getStoredUser(),
        ...data,
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Foto harus berformat JPG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Ukuran foto maksimal 2 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setSuccess("");
    setSelectedPhoto(file);
  };

  const handleSave = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
      };

      if (isMember) {
        payload.student_number = form.student_number.trim();
        payload.class_name = form.class_name.trim();
      }

      const response = await updateProfile(payload);
      const updatedProfile = response.data;

      setProfile((previous) => ({
        ...previous,
        ...updatedProfile,
      }));

      setStoredUser({
        ...getStoredUser(),
        ...updatedProfile,
      });

      setSuccess("Profil berhasil diperbarui.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleUploadPhoto = async () => {
    if (!selectedPhoto) return;

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const response = await updateProfilePhoto(selectedPhoto);
      const updatedProfile = response.data;

      setProfile((previous) => ({
        ...previous,
        ...updatedProfile,
      }));

      setStoredUser({
        ...getStoredUser(),
        ...updatedProfile,
      });

      setSelectedPhoto(null);
      setSuccess("Foto profil berhasil diperbarui.");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const photoUrl = previewPhoto
    ? previewPhoto
    : profile?.profile_photo
      ? `${API_ORIGIN}${profile.profile_photo}`
      : "";

  if (loading) {
    return (
      <div className="profile-loading">
        <LoaderCircle className="profile-spinner" size={28} />
        <p>Memuat profil...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-page">
        <div className="profile-alert error">
          <AlertCircle size={18} />
          {error || "Data profil tidak dapat dimuat."}
        </div>

        <button className="profile-button primary" onClick={loadProfile}>
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <main className="profile-page">
      <div className="profile-heading">
        <div>
          <span className="profile-eyebrow">AKUN SAYA</span>
          <h1>Profil Saya</h1>
          <p>Kelola informasi pribadi dan foto profil akun Bookly.</p>
        </div>
      </div>

      {error && (
        <div className="profile-alert error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="profile-alert success">
          <ShieldCheck size={18} />
          {success}
        </div>
      )}

      <div className="profile-grid">
        <section className="profile-card profile-photo-card">
          <div className="profile-card-heading">
            <h2>Foto Profil</h2>
            <p>Gunakan foto yang jelas agar mudah dikenali.</p>
          </div>

          <div className="profile-avatar-wrapper">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt="Foto profil"
                className="profile-avatar-image"
              />
            ) : (
              <div className="profile-avatar-placeholder">
                <UserRound size={54} />
              </div>
            )}

            <button
              type="button"
              className="profile-camera-button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Pilih foto profil"
            >
              <Camera size={18} />
            </button>
          </div>

          <h3>{profile.full_name}</h3>
          <span className="profile-role">
            {profile.role === "admin"
              ? "Pengelola Perpustakaan"
              : "Anggota Perpustakaan"}
          </span>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={handlePhotoChange}
          />

          <button
            type="button"
            className="profile-button secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Camera size={16} />
            Pilih Foto
          </button>

          {selectedPhoto && (
            <div className="profile-photo-actions">
              <span>{selectedPhoto.name}</span>

              <button
                type="button"
                className="profile-button primary"
                onClick={handleUploadPhoto}
                disabled={uploading}
              >
                {uploading ? (
                  <LoaderCircle className="profile-spinner" size={16} />
                ) : (
                  <Save size={16} />
                )}
                {uploading ? "Mengunggah..." : "Simpan Foto"}
              </button>

              <button
                type="button"
                className="profile-cancel-button"
                onClick={() => {
                  setSelectedPhoto(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                }}
              >
                Batalkan
              </button>
            </div>
          )}

          <small className="profile-photo-note">
            Format JPG, PNG, atau WebP. Maksimal 2 MB.
          </small>
        </section>

        <section className="profile-card profile-form-card">
          <div className="profile-card-heading">
            <h2>Informasi Pribadi</h2>
            <p>Pastikan informasi akun selalu terbaru.</p>
          </div>

          <form onSubmit={handleSave}>
            <div className="profile-field">
              <label htmlFor="full_name">Nama Lengkap</label>
              <div className="profile-input-wrapper">
                <UserRound size={18} />
                <input
                  id="full_name"
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  placeholder="Masukkan nama lengkap"
                  required
                  maxLength={100}
                />
              </div>
            </div>

            <div className="profile-field">
              <label htmlFor="email">Alamat Email</label>
              <div className="profile-input-wrapper">
                <Mail size={18} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Masukkan alamat email"
                  required
                />
              </div>
            </div>

            {isMember && (
              <>
                <div className="profile-field">
                  <label htmlFor="student_number">
                    Nomor Induk Siswa
                  </label>
                  <div className="profile-input-wrapper">
                    <Hash size={18} />
                    <input
                      id="student_number"
                      name="student_number"
                      value={form.student_number}
                      onChange={handleChange}
                      placeholder="Masukkan NIS"
                    />
                  </div>
                </div>

                <div className="profile-field">
                  <label htmlFor="class_name">Kelas</label>
                  <div className="profile-input-wrapper">
                    <GraduationCap size={18} />
                    <input
                      id="class_name"
                      name="class_name"
                      value={form.class_name}
                      onChange={handleChange}
                      placeholder="Contoh: XII IPA 1"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="profile-field">
              <label>Role Akun</label>
              <div className="profile-input-wrapper profile-readonly">
                <ShieldCheck size={18} />
                <input
                  value={
                    profile.role === "admin"
                      ? "Administrator"
                      : "Anggota"
                  }
                  readOnly
                />
              </div>
            </div>

            <button
              type="submit"
              className="profile-button primary profile-save-button"
              disabled={saving}
            >
              {saving ? (
                <LoaderCircle className="profile-spinner" size={17} />
              ) : (
                <Save size={17} />
              )}
              {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

export default Profile;

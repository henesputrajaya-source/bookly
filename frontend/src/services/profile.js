
import api from "./api";

// ==========================================
// GET PROFILE
// ==========================================
export const getProfile = async () => {
  const response = await api.get("/auth/profile");
  return response.data;
};

// ==========================================
// UPDATE PROFILE
// ==========================================
export const updateProfile = async (profileData) => {
  const response = await api.put("/auth/profile", profileData);
  return response.data;
};

// ==========================================
// UPDATE PROFILE PHOTO
// ==========================================
export const updateProfilePhoto = async (photoFile) => {
  const formData = new FormData();

  formData.append("profile_photo", photoFile);

  const response = await api.post(
    "/auth/profile/photo",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

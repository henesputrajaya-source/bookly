
const TOKEN_KEY = "bookly_token";
const USER_KEY = "bookly_user";

export const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) || null;
  } catch {
    return null;
  }
};

export const setStoredUser = (user) => {
  if (!user || typeof user !== "object") return;

  localStorage.setItem(USER_KEY, JSON.stringify(user));

  // Memberi tahu komponen lain bahwa data pengguna berubah.
  window.dispatchEvent(new Event("bookly:user-updated"));
};

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

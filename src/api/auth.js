// src/api/auth.js
import api from "./api";

/**
 * ✅ Save access/refresh tokens and fetch the logged-in user's data
 */
export async function setTokens({ access, refresh }) {
  try {
    // Save tokens in localStorage
    localStorage.setItem("token", access);
    localStorage.setItem("refresh", refresh);

    // Fetch user info from API
    const res = await api.get("users/me/");
    localStorage.setItem("hms_user", JSON.stringify(res.data));

    console.log("✅ Tokens and user saved successfully");
  } catch (err) {
    console.error("Failed to set tokens:", err);
    throw err;
  }
}

/**
 * ✅ Clear all stored tokens and user info
 */
export function clearTokens() {
  localStorage.removeItem("token");
  localStorage.removeItem("refresh");
  localStorage.removeItem("hms_user");
}

/**
 * ✅ Check if user is currently logged in
 */
export function isLoggedIn() {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("hms_user");
  return !!(token && user);
}

/**
 * ✅ Get the current logged-in user details
 */
export function getUser() {
  try {
    const userData = localStorage.getItem("hms_user");
    return userData ? JSON.parse(userData) : null;
  } catch (err) {
    console.error("Failed to parse user data:", err);
    return null;
  }
}
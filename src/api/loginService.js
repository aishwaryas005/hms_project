// src/api/loginService.js
import axios from "axios";
import { setTokens, setUser } from "./auth";

const API_BASE = process.env.REACT_APP_API_BASE || "http://127.0.0.1:8000";

export async function login(username, password) {
  const resp = await axios.post(`${API_BASE}/api/token/`, { username, password });
  const { access, refresh } = resp.data;
  // if you want, fetch /api/users/me/ or user info endpoint. We'll store username as quick user info:
  setTokens({ access, refresh });
  // Optionally fetch user details if you have endpoint for that.
  return resp.data;
}

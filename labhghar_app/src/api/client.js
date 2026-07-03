import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE = "https://labhghar.onrender.com/api";

// =======================
// Token Helper Functions
// =======================

export async function saveToken(token) {
  if (!token) return;

  if (Platform.OS === "web") {
    localStorage.setItem("token", token);
  } else {
    await AsyncStorage.setItem("token", token);
  }
}

export async function getToken() {
  if (Platform.OS === "web") {
    return localStorage.getItem("token") || "";
  }

  return (await AsyncStorage.getItem("token")) || "";
}

export async function removeToken() {
  if (Platform.OS === "web") {
    localStorage.removeItem("token");
  } else {
    await AsyncStorage.removeItem("token");
  }
}

// =======================
// Common Request Function
// =======================

async function request(path, options = {}) {
  const { token: optToken, headers: optHeaders, ...restOptions } = options;

  const token = optToken || (await getToken());

  if (__DEV__) {
    console.log("Current Token:", token ? `${token.substring(0, 20)}...` : "(empty)");
  }

  const headers = {
    "Content-Type": "application/json",
    ...optHeaders,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const maxRetries = 2;
  let lastError = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const res = await fetch(`${API_BASE}${path}`, {
        ...restOptions,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      let data = {};

      try {
        data = await res.json();
      } catch (e) { }

      if (!res.ok) {
        throw new Error(data.detail || data.message || `Server error (${res.status})`);
      }

      return data;
    } catch (err) {
      lastError = err;

      if (err.message && !err.message.includes("Server error")) {
        if (err.name === "AbortError" || err.message.includes("abort")) {
          lastError = new Error("Server jawaab nahi de raha. Internet check karein aur dobara try karein.");
        } else if (err.message.includes("Network request failed") || err.message.includes("Failed to fetch")) {
          lastError = new Error("Internet connection nahi hai. Network check karein.");
        }
      }

      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
        continue;
      }
    }
  }

  throw lastError || new Error("Request fail ho gaya. Server start ho raha hai, thodi der baad try karein.");
}

// =======================
// AUTH
// =======================

export async function signup(data) {
  return request("/auth/signup", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function login(data) {
  const response = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });

  // Auto Save Token
  const token =
    response.token ||
    response.access_token ||
    response.accessToken ||
    "";

  if (token) {
    await saveToken(token);
  }

  return response;
}

export async function getMe(token) {
  return request("/auth/me", { token });
}

export async function updateProfile(data, token) {
  return request("/auth/update-profile", {
    method: "PUT",
    body: JSON.stringify(data),
    token,
  });
}

export async function changePassword(oldPassword, newPassword, token) {
  return request("/auth/change-password", {
    method: "POST",
    body: JSON.stringify({
      old_password: oldPassword,
      new_password: newPassword,
    }),
    token,
  });
}

export async function forgotPassword(email, newPassword) {
  return request("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({
      email,
      new_password: newPassword,
    }),
  });
}

export async function generatePin(token) {
  return request("/auth/generate-pin", {
    method: "POST",
    body: JSON.stringify({}),
    token,
  });
}

export async function verifyPin(pin, token) {
  return request("/auth/verify-pin", {
    method: "POST",
    body: JSON.stringify({ pin }),
    token,
  });
}

// =======================
// SCHEMES
// =======================

export async function getSchemes(filters = {}, token = "") {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });

  return request(`/schemes${params.toString() ? "?" + params : ""}`, {
    token,
  });
}

export async function getScheme(id) {
  return request(`/schemes/${id}`);
}

// =======================
// BOOKMARKS
// =======================

export async function getBookmarks(token) {
  return request("/bookmarks", { token });
}

export async function addBookmark(id, token) {
  return request("/bookmarks", {
    method: "POST",
    body: JSON.stringify({
      scheme_id: id,
    }),
    token,
  });
}

export async function removeBookmark(id, token) {
  return request(`/bookmarks/${id}`, {
    method: "DELETE",
    token,
  });
}
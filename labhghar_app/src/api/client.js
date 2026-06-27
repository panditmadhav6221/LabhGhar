import { Platform } from "react-native";

// If testing on a physical phone, make sure it is on the same Wi-Fi network as this PC
const DEV_IP = "10.51.223.78"; 

const API_BASE = Platform.OS === "web"
  ? "http://localhost:8000/api"
  : `http://${DEV_IP}:8000/api`;

async function request(path, options = {}) {
  const token = options.token || "";
  const url = `${API_BASE}${path}`;

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Network error" }));
    throw new Error(err.detail || "Request failed");
  }

  return res.json();
}

export async function signup(data) {
  return request("/auth/signup", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function login(data) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getMe(token) {
  return request("/auth/me", { token });
}

export async function getSchemes(filters = {}, token = "") {
  const params = new URLSearchParams();
  if (filters.category) params.append("category", filters.category);
  if (filters.state) params.append("state", filters.state);
  if (filters.age) params.append("age", filters.age);
  if (filters.search) params.append("search", filters.search);
  if (filters.gender) params.append("gender", filters.gender);
  if (filters.income) params.append("income", filters.income);
  if (filters.education) params.append("education", filters.education);
  if (filters.employment) params.append("employment", filters.employment);
  if (filters.schemeType) params.append("scheme_type", filters.schemeType);
  if (filters.minority) params.append("minority", filters.minority);
  if (filters.disability) params.append("disability", filters.disability);
  if (filters.maritalStatus) params.append("marital_status", filters.maritalStatus);
  if (filters.children) params.append("children", filters.children);
  if (filters.familyIncome) params.append("family_income", filters.familyIncome);
  if (filters.urbanRural) params.append("urban_rural", filters.urbanRural);
  if (filters.farmerType) params.append("farmer_type", filters.farmerType);
  if (filters.occupation) params.append("occupation", filters.occupation);

  const query = params.toString();
  return request(`/schemes${query ? "?" + query : ""}`, { token });
}

export async function getScheme(schemeId) {
  return request(`/schemes/${schemeId}`);
}

export async function getBookmarks(token) {
  return request("/bookmarks", { token });
}

export async function addBookmark(schemeId, token) {
  return request("/bookmarks", {
    method: "POST",
    body: JSON.stringify({ scheme_id: schemeId }),
    token,
  });
}

export async function removeBookmark(schemeId, token) {
  return request(`/bookmarks/${schemeId}`, {
    method: "DELETE",
    token,
  });
}

export async function forgotPassword(email, newPassword) {
  return request("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email, new_password: newPassword }),
  });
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
    body: JSON.stringify({ old_password: oldPassword, new_password: newPassword }),
    token,
  });
}

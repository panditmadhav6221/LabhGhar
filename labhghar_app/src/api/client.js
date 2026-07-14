import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";

const API_BASE = process.env.EXPO_PUBLIC_API_URL || "https://labhghar.onrender.com/api";

// =======================
// Password Hashing (SHA-256)
// =======================

async function hashPassword(password) {
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password
  );
}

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
      const timeoutId = setTimeout(() => controller.abort(), 30000);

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
        const err = new Error(data.detail || data.message || `Server error (${res.status})`);
        err.status = res.status;
        throw err;
      }

      return data;
    } catch (err) {
      lastError = err;

      if (err.status === 401 || err.status === 403 || err.status === 404) {
        throw err;
      }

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
  const hashedData = { ...data };
  if (hashedData.password) {
    hashedData.password = await hashPassword(hashedData.password);
  }
  return request("/auth/signup", {
    method: "POST",
    body: JSON.stringify(hashedData),
  });
}

export async function login(data) {
  const hashedData = { ...data };
  if (hashedData.password) {
    hashedData.password = await hashPassword(hashedData.password);
  }
  const response = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify(hashedData),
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
      old_password: await hashPassword(oldPassword),
      new_password: await hashPassword(newPassword),
    }),
    token,
  });
}

export async function forgotPassword(email, newPassword) {
  return request("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({
      email,
      new_password: await hashPassword(newPassword),
    }),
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

  const { sort, statusFilter, schemeLevel, ...otherFilters } = filters;

  Object.entries(otherFilters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });

  if (sort) params.append("sort", sort);
  if (statusFilter) params.append("status_filter", statusFilter);
  if (schemeLevel) params.append("scheme_level", schemeLevel);

  return request(`/schemes${params.toString() ? "?" + params : ""}`, {
    token,
  });
}

export async function getScheme(id, token = "") {
  return request(`/schemes/${Number(id)}`, { token });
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
      scheme_id: Number(id),
    }),
    token,
  });
}

export async function removeBookmark(id, token) {
  return request(`/bookmarks/${Number(id)}`, {
    method: "DELETE",
    token,
  });
}

export async function getBookmarkCount(token) {
  return request("/bookmarks/count", { token });
}

export async function clearAllBookmarks(token) {
  return request("/bookmarks", {
    method: "DELETE",
    token,
  });
}

// =======================
// GOVT UPDATES
// =======================

export async function getGovtUpdates(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });
  return request(`/updates${params.toString() ? "?" + params : ""}`);
}

export async function refreshGovtUpdates() {
  return request("/updates/refresh", { method: "POST" });
}

// =======================
// SCRAPER (Admin)
// =======================

export async function scrapeSchemes(token) {
  return request("/scrape/schemes", { method: "POST", token });
}

export async function deactivateExpiredSchemes(token) {
  return request("/scrape/deactivate-expired", { method: "POST", token });
}

// =======================
// NOTIFICATIONS
// =======================

export async function getNotifications(token) {
  return request("/notifications", { token });
}

export async function markNotificationRead(id, token) {
  return request(`/notifications/${id}/read`, { method: "PUT", token });
}

export async function markAllNotificationsRead(token) {
  return request("/notifications/read-all", { method: "PUT", token });
}

export async function deleteNotification(id, token) {
  return request(`/notifications/${id}`, { method: "DELETE", token });
}

export async function registerPushToken(pushToken, platform, token) {
  return request("/notifications/register-push", {
    method: "POST",
    body: JSON.stringify({ token: pushToken, platform }),
    token,
  });
}

// =======================
// APPLICATION TRACKING
// =======================

export async function getApplications(token) {
  return request("/application-tracking", { token });
}

export async function addApplication(data, token) {
  return request("/application-tracking", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  });
}

export async function updateApplication(id, data, token) {
  return request(`/application-tracking/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
    token,
  });
}

export async function deleteApplication(id, token) {
  return request(`/application-tracking/${id}`, { method: "DELETE", token });
}

// =======================
// SCHOLARSHIPS (Enhanced)
// =======================

export async function getScholarships(category, token) {
  const params = category && category !== "All" ? `?category=${category}` : "";
  return request(`/scholarships${params}`, { token });
}

export async function getScholarshipsList(filters = {}, token = "") {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });
  return request(`/scholarships${params.toString() ? "?" + params : ""}`, { token });
}

export async function getScholarship(id, token = "") {
  return request(`/scholarships/${Number(id)}`, { token });
}

export async function getScholarshipCount(token) {
  return request("/scholarships/count", { token });
}

export async function getUpcomingScholarships(days = 30, token = "") {
  return request(`/scholarships/upcoming?days=${days}`, { token });
}

export async function getClosingSoonScholarships(token = "") {
  return request("/scholarships/closing-soon", { token });
}

export async function toggleScholarshipApply(scholarshipId, token) {
  return request(`/scholarships/${scholarshipId}/apply`, {
    method: "POST",
    token,
  });
}

export async function getScholarshipCalendar(month, year, token = "") {
  const params = new URLSearchParams();
  if (month) params.append("month", month);
  if (year) params.append("year", year);
  return request(`/scholarships/calendar${params.toString() ? "?" + params : ""}`, { token });
}

export async function getScholarshipBookmarks(token) {
  return request("/scholarships/bookmarks/list", { token });
}

export async function addScholarshipBookmark(scholarshipId, token) {
  return request("/scholarships/bookmarks", {
    method: "POST",
    body: JSON.stringify({ scholarship_id: Number(scholarshipId) }),
    token,
  });
}

export async function removeScholarshipBookmark(scholarshipId, token) {
  return request(`/scholarships/bookmarks/${Number(scholarshipId)}`, {
    method: "DELETE",
    token,
  });
}

export async function getScholarshipProgress(token) {
  return request("/scholarships/progress/list", { token });
}

export async function updateScholarshipProgress(data, token) {
  return request("/scholarships/progress", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  });
}

export async function getScholarshipProfile(token) {
  return request("/scholarships/profile/me", { token });
}

export async function updateScholarshipProfile(data, token) {
  return request("/scholarships/profile", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  });
}

export async function checkScholarshipEligibility(token) {
  return request("/scholarships/eligibility/check", { token });
}

export async function createScholarshipReminder(data, token) {
  return request("/scholarships/reminders", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  });
}

export async function removeScholarshipReminder(scholarshipId, token) {
  return request(`/scholarships/reminders/${Number(scholarshipId)}`, {
    method: "DELETE",
    token,
  });
}

export async function getScholarshipReminders(token) {
  return request("/scholarships/reminders/list", { token });
}

// =======================
// NEARBY SERVICES
// =======================
// getNearbyServices is defined at the bottom of this file with full coords & filters parameters.


// =======================
// LIFE EVENTS
// =======================

export async function getLifeEvents() {
  return request("/life-events");
}

// =======================
// FEEDBACK
// =======================

export async function submitFeedback(data, token) {
  return request("/feedback", {
    method: "POST",
    body: JSON.stringify(data),
    token,
  });
}

export async function getFAQs() {
  return request("/feedback/faq");
}

// =======================
// AI CHAT
// =======================

export async function sendChatMessage(message, history = [], token) {
  return request("/ai-chat", {
    method: "POST",
    body: JSON.stringify({ message, history }),
    token,
  });
}

export async function sendGuestChatMessage(message, history = []) {
  return request("/ai-chat/guest", {
    method: "POST",
    body: JSON.stringify({ message, history }),
  });
}

// =======================
// REFERRALS
// =======================

export async function getReferral(token) {
  return request("/referrals", { token });
}

export async function claimReferral(referralCode, token) {
  return request("/referrals/claim", {
    method: "POST",
    body: JSON.stringify({ referral_code: referralCode }),
    token,
  });
}

// =======================
// NEARBY SERVICES & CAMPS
// =======================

export async function getNearbyServices(coords = {}, filters = {}, token = "") {
  const params = new URLSearchParams();
  if (coords.latitude !== undefined && coords.latitude !== null) {
    params.append("lat", coords.latitude);
  }
  if (coords.longitude !== undefined && coords.longitude !== null) {
    params.append("lng", coords.longitude);
  }
  
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });
  
  return request(`/nearby-services${params.toString() ? "?" + params : ""}`, { token });
}

export async function getGovernmentCamps(token = "") {
  return request("/nearby-services/camps", { token });
}

export async function toggleFavoriteService(serviceId, token) {
  return request(`/nearby-services/${serviceId}/favorite`, {
    method: "POST",
    token,
  });
}

export async function getServiceReviews(serviceId, token = "") {
  return request(`/nearby-services/${serviceId}/reviews`, { token });
}

export async function submitServiceReview(serviceId, reviewData, token) {
  return request(`/nearby-services/${serviceId}/reviews`, {
    method: "POST",
    body: JSON.stringify(reviewData),
    token,
  });
}

// =======================
// CALENDAR EVENTS
// =======================

export async function getCalendarEvents(filters = {}, token = "") {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });
  return request(`/calendar${params.toString() ? "?" + params : ""}`, { token });
}

export async function getCalendarEvent(eventId, token = "") {
  return request(`/calendar/${eventId}`, { token });
}

export async function getTodayEvents(token = "") {
  return request("/calendar/today", { token });
}

export async function getUpcomingEvents(days = 30, token = "") {
  return request(`/calendar/upcoming?days=${days}`, { token });
}

export async function getDeadlineEvents(token = "") {
  return request("/calendar/deadlines", { token });
}

export async function getHolidayEvents(year, state, token = "") {
  const params = new URLSearchParams();
  if (year) params.append("year", year);
  if (state) params.append("state", state);
  return request(`/calendar/holidays${params.toString() ? "?" + params : ""}`, { token });
}

export async function searchCalendarEvents(query, token = "") {
  return request(`/calendar/search?q=${encodeURIComponent(query)}`, { token });
}

export async function getCalendarCategories() {
  return request("/calendar/categories/list");
}

export async function getCalendarStats(token = "") {
  return request("/calendar/stats/summary", { token });
}

export async function bookmarkCalendarEvent(eventId, reminderDate, reminderSet, token) {
  return request("/calendar/bookmark", {
    method: "POST",
    body: JSON.stringify({ event_id: eventId, reminder_date: reminderDate, reminder_set: reminderSet }),
    token,
  });
}

export async function getBookmarkedEvents(token) {
  return request("/calendar/bookmarks/list", { token });
}

// =======================
// EXAMS
// =======================

export async function getExamCategories() {
  return request("/exams");
}

export async function getExamsByCategory(category) {
  return request(`/exams/${category}`);
}

export async function getExamResults(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v); });
  return request(`/exams/results/list${params.toString() ? "?" + params : ""}`);
}

export async function getExamResultDetail(resultId) {
  return request(`/exams/results/${resultId}`);
}

export async function getAdmitCards(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v); });
  return request(`/exams/admit-cards/list${params.toString() ? "?" + params : ""}`);
}

export async function getAnswerKeys(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v); });
  return request(`/exams/answer-keys/list${params.toString() ? "?" + params : ""}`);
}

export async function getCutoffs(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v); });
  return request(`/exams/cutoffs/list${params.toString() ? "?" + params : ""}`);
}

export async function getCutoffDetail(cutoffId) {
  return request(`/exams/cutoffs/${cutoffId}`);
}

export async function getInterviews(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v); });
  return request(`/exams/interviews/list${params.toString() ? "?" + params : ""}`);
}

export async function getExamCalendar() {
  return request("/exams/calendar/list");
}

export async function searchExams(query) {
  return request(`/exams/search?q=${encodeURIComponent(query)}`);
}

// =======================
// CERTIFICATES
// =======================

export async function getCertificates(category = "") {
  const params = category ? `?category=${category}` : "";
  return request(`/certificates${params}`);
}

export async function getCertificateCategories() {
  return request("/certificates/categories");
}

export async function getCertificateDetail(certId) {
  return request(`/certificates/${certId}`);
}

export async function searchCertificates(query) {
  return request(`/certificates/search/${encodeURIComponent(query)}`);
}

export async function toggleCertificateBookmark(certificateId, token) {
  return request("/certificates/bookmarks", {
    method: "POST",
    body: JSON.stringify({ user_id: token, certificate_id: certificateId }),
  });
}

export async function getCertificateBookmarks(token) {
  return request(`/certificates/user/bookmarks?user_id=${token}`);
}
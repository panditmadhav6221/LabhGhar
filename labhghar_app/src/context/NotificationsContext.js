import React, { createContext, useState, useEffect, useCallback, useContext } from "react";
import { Platform } from "react-native";
import Constants from "expo-constants";
import { AuthContext } from "./AuthContext";
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification as apiDeleteNotification,
  registerPushToken,
} from "../api/client";

export const NotificationsContext = createContext();

export function NotificationsProvider({ children }) {
  const { token } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await getNotifications(token);
      setNotifications(res.notifications || []);
      setUnreadCount(res.unread_count || 0);
    } catch (e) {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const markRead = async (id) => {
    try {
      const notif = notifications.find((n) => n.id === id);
      await markNotificationRead(id, token);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      if (notif && !notif.is_read) setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (e) {}
  };

  const markAllRead = async () => {
    try {
      await markAllNotificationsRead(token);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (e) {}
  };

  const deleteNotif = async (id) => {
    try {
      await apiDeleteNotification(id, token);
      const wasUnread = notifications.find((n) => n.id === id && !n.is_read);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      if (wasUnread) setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (e) {}
  };

  const registerForPush = async () => {
    if (!token || Platform.OS === "web") return;

    // Push notifications are not supported in Expo Go starting with SDK 53
    if (Constants.appOwnership === "expo") {
      console.warn("Push notifications are disabled in Expo Go. Use a custom development build to test remote notifications.");
      return;
    }

    try {
      const { default: Notifications } = await import("expo-notifications");
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== "granted") return;

      const pushToken = await Notifications.getExpoPushTokenAsync();
      await registerPushToken(pushToken.data, Platform.OS, token);
    } catch (e) {}
  };

  useEffect(() => {
    if (token) registerForPush();
  }, [token]);

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        fetchNotifications,
        markRead,
        markAllRead,
        deleteNotif,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

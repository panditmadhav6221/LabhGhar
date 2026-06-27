import React, { useContext } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../context/ThemeContext";

/**
 * CustomAlert Component:
 * Naye features ka description:
 * Yeh component standard React Native Alert ki jagah use kiya gaya hai.
 * Browser (Web) aur Android/iOS dono platforms par support karta hai aur dark/light theme options ke anusar automatically render hota hai.
 *
 * Props:
 * - visible (boolean): alert popup show ya hide karne ke liye.
 * - title (string): error/warning/success ka header title.
 * - message (string): problem ka description detail.
 * - type (string): "error" (red), "success" (green), "info" (blue) ke basis par layout alert change hoga.
 * - onClose (function): OK button ya hardware back button dabane par modal close karne ka handler function.
 */
const { width } = Dimensions.get("window");

export default function CustomAlert({
  visible,
  title,
  message,
  type = "error", // Default color status warning 'error' type hai
  onClose,
}) {
  const { colors } = useContext(ThemeContext);


  const getHeaderColor = () => {
    switch (type) {
      case "success":
        return colors.success;
      case "info":
        return colors.primary;
      case "error":
      default:
        return colors.danger;
    }
  };

  const getIconName = () => {
    switch (type) {
      case "success":
        return "checkmark-circle";
      case "info":
        return "information-circle";
      case "error":
      default:
        return "alert-circle";
    }
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.alertContainer, { backgroundColor: colors.card }]}>
          <View style={[styles.header, { backgroundColor: getHeaderColor() }]}>
            <Ionicons name={getIconName()} size={36} color="#FFFFFF" />
            <Text style={styles.headerTitle}>{title}</Text>
          </View>
          <View style={styles.body}>
            <Text style={[styles.message, { color: colors.textSecondary }]}>
              {message}
            </Text>
            <TouchableOpacity
              style={[styles.button, { backgroundColor: getHeaderColor() }]}
              onPress={onClose}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  alertContainer: {
    width: Math.min(width * 0.85, 360),
    borderRadius: 20,
    overflow: "hidden",
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },
  header: {
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 4,
  },
  body: {
    padding: 24,
    alignItems: "center",
  },
  message: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  button: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});

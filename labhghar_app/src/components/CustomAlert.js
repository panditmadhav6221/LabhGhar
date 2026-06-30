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

const { width } = Dimensions.get("window");

export default function CustomAlert({
  visible,
  title,
  message,
  type = "error",
  onClose,
}) {
  const { colors } = useContext(ThemeContext);

  const getHeaderColor = () => {
    switch (type) {
      case "success":
        return colors.green;
      case "info":
        return colors.navyBlue;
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
        <View style={[styles.alertContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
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
    borderRadius: 12,
    overflow: "hidden",
    elevation: 10,
    borderWidth: 1,
  },
  header: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 4,
  },
  body: {
    padding: 24,
    alignItems: "center",
  },
  message: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
  },
  button: {
    width: "100%",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
});

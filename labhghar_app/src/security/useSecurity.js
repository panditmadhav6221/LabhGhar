import { useState, useEffect, useCallback } from "react";
import { Platform, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

let ExpoSecureStore = null;
if (Platform.OS !== "web") {
  ExpoSecureStore = require("expo-secure-store");
}

let LocalAuthentication = null;
if (Platform.OS !== "web") {
  LocalAuthentication = require("expo-local-authentication");
}

const SecureStorage = {
  getItemAsync: async (key) => {
    if (Platform.OS === "web") {
      return await AsyncStorage.getItem(key);
    }
    return await ExpoSecureStore.getItemAsync(key);
  },
  setItemAsync: async (key, value) => {
    if (Platform.OS === "web") {
      return await AsyncStorage.setItem(key, value);
    }
    return await ExpoSecureStore.setItemAsync(key, value);
  },
  deleteItemAsync: async (key) => {
    if (Platform.OS === "web") {
      return await AsyncStorage.removeItem(key);
    }
    return await ExpoSecureStore.deleteItemAsync(key);
  },
};

const SECURITY_KEYS = {
  PIN: "doc_security_pin",
  QUESTIONS: "doc_security_questions",
  BIOMETRIC_ENABLED: "doc_biometric_enabled",
  PIN_ATTEMPTS: "doc_pin_attempts",
  LAST_ATTEMPT_TIME: "doc_last_attempt_time",
};

const SECURITY_QUESTIONS = [
  { id: "q1", textHi: "Aapki maa ka maiden naam kya hai?", textEn: "What is your mother's maiden name?" },
  { id: "q2", textHi: "Aapke pehle paaltu jaanwar ka naam kya tha?", textEn: "What was the name of your first pet?" },
  { id: "q3", textHi: "Aap kis sheher mein paida hue?", textEn: "What city were you born in?" },
  { id: "q4", textHi: "Aapka pasandida khana kya hai?", textEn: "What is your favorite food?" },
  { id: "q5", textHi: "Aapki pehli school ka naam kya hai?", textEn: "What was the name of your first school?" },
  { id: "q6", textHi: "Aapke pita ka pehla kaam kya tha?", textEn: "What was your father's first job?" },
];

const MAX_WRONG_ATTEMPTS = 4;
const LOCKOUT_DURATION = 3 * 24 * 60 * 60; // 3 days in seconds

export { SECURITY_QUESTIONS, MAX_WRONG_ATTEMPTS, LOCKOUT_DURATION, SecureStorage };

export default function useSecurity() {
  const [isSetup, setIsSetup] = useState(null);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockoutTimer, setLockoutTimer] = useState(0);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [biometricType, setBiometricType] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkSecurityStatus();
  }, []);

  useEffect(() => {
    if (lockoutTimer > 0) {
      const t = setTimeout(() => setLockoutTimer(lockoutTimer - 1), 1000);
      return () => clearTimeout(t);
    }
    if (lockoutTimer === 0 && isLocked) {
      setIsLocked(false);
      setWrongAttempts(0);
      SecureStorage.setItemAsync(SECURITY_KEYS.PIN_ATTEMPTS, "0");
    }
  }, [lockoutTimer, isLocked]);

  const checkSecurityStatus = async () => {
    try {
      const pin = await SecureStorage.getItemAsync(SECURITY_KEYS.PIN);
      setIsSetup(!!pin);

      const bioEnabled = await SecureStorage.getItemAsync(SECURITY_KEYS.BIOMETRIC_ENABLED);
      setBiometricEnabled(bioEnabled === "true");

      const attempts = await SecureStorage.getItemAsync(SECURITY_KEYS.PIN_ATTEMPTS);
      setWrongAttempts(parseInt(attempts || "0", 10));

      const lastTime = await SecureStorage.getItemAsync(SECURITY_KEYS.LAST_ATTEMPT_TIME);
      if (lastTime && parseInt(attempts || "0", 10) >= MAX_WRONG_ATTEMPTS) {
        const elapsed = (Date.now() - parseInt(lastTime, 10)) / 1000;
        if (elapsed < LOCKOUT_DURATION) {
          setIsLocked(true);
          setLockoutTimer(Math.ceil(LOCKOUT_DURATION - elapsed));
        } else {
          setIsLocked(false);
          setWrongAttempts(0);
          await SecureStorage.setItemAsync(SECURITY_KEYS.PIN_ATTEMPTS, "0");
        }
      }

      await checkBiometricAvailability();
    } catch (error) {
      console.error("Security check error:", error);
    } finally {
      setLoading(false);
    }
  };

  const checkBiometricAvailability = async () => {
    if (Platform.OS === "web") {
      setBiometricAvailable(false);
      return;
    }

    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      setBiometricAvailable(compatible && enrolled);

      if (compatible && enrolled) {
        const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
        if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
          setBiometricType("face");
        } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
          setBiometricType("fingerprint");
        }
      }
    } catch (error) {
      setBiometricAvailable(false);
    }
  };

  const setupPin = async (pin) => {
    await SecureStorage.setItemAsync(SECURITY_KEYS.PIN, pin);
    setIsSetup(true);
  };

  const setupSecurityQuestions = async (questions) => {
    await SecureStorage.setItemAsync(SECURITY_KEYS.QUESTIONS, JSON.stringify(questions));
  };

  const getSecurityQuestions = async () => {
    const data = await SecureStorage.getItemAsync(SECURITY_KEYS.QUESTIONS);
    return data ? JSON.parse(data) : null;
  };

  const verifyPin = async (pin) => {
    if (isLocked) return { success: false, locked: true };

    const storedPin = await SecureStorage.getItemAsync(SECURITY_KEYS.PIN);

    if (pin === storedPin) {
      setWrongAttempts(0);
      await SecureStorage.setItemAsync(SECURITY_KEYS.PIN_ATTEMPTS, "0");
      return { success: true };
    }

    const newAttempts = wrongAttempts + 1;
    setWrongAttempts(newAttempts);
    await SecureStorage.setItemAsync(SECURITY_KEYS.PIN_ATTEMPTS, newAttempts.toString());
    await SecureStorage.setItemAsync(SECURITY_KEYS.LAST_ATTEMPT_TIME, Date.now().toString());

    if (newAttempts >= MAX_WRONG_ATTEMPTS) {
      setIsLocked(true);
      setLockoutTimer(LOCKOUT_DURATION);
      return { success: false, locked: true, showForgetPin: true };
    }

    return {
      success: false,
      attemptsLeft: MAX_WRONG_ATTEMPTS - newAttempts,
      showForgetPin: newAttempts >= MAX_WRONG_ATTEMPTS - 1,
    };
  };

  const verifySecurityAnswers = async (answers) => {
    const stored = await SecureStorage.getItemAsync(SECURITY_KEYS.QUESTIONS);
    if (!stored) return { success: false };

    const storedQuestions = JSON.parse(stored);
    let correctCount = 0;

    for (let i = 0; i < storedQuestions.length; i++) {
      const storedQ = storedQuestions[i];
      const provided = answers[i];
      if (
        provided &&
        provided.answer &&
        storedQ.answer.toLowerCase().trim() === provided.answer.toLowerCase().trim()
      ) {
        correctCount++;
      }
    }

    return { success: correctCount >= 1 };
  };

  const resetPin = async (newPin) => {
    await SecureStorage.setItemAsync(SECURITY_KEYS.PIN, newPin);
    setWrongAttempts(0);
    setIsLocked(false);
    setLockoutTimer(0);
    await SecureStorage.setItemAsync(SECURITY_KEYS.PIN_ATTEMPTS, "0");
  };

  const authenticateWithBiometric = async () => {
    if (Platform.OS === "web" || !biometricAvailable || !biometricEnabled) {
      return { success: false };
    }

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Documents unlock karein",
        cancelLabel: "Cancel",
        disableDeviceFallback: false,
        fallbackLabel: "PIN use karein",
      });

      return { success: result.success };
    } catch (error) {
      return { success: false };
    }
  };

  const enableBiometric = async () => {
    if (!biometricAvailable) return false;

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Biometric enable karne ke liye authenticate karein",
      cancelLabel: "Cancel",
    });

    if (result.success) {
      await SecureStorage.setItemAsync(SECURITY_KEYS.BIOMETRIC_ENABLED, "true");
      setBiometricEnabled(true);
      return true;
    }
    return false;
  };

  const disableBiometric = async () => {
    await SecureStorage.setItemAsync(SECURITY_KEYS.BIOMETRIC_ENABLED, "false");
    setBiometricEnabled(false);
  };

  const resetAllSecurity = async () => {
    await SecureStorage.deleteItemAsync(SECURITY_KEYS.PIN);
    await SecureStorage.deleteItemAsync(SECURITY_KEYS.QUESTIONS);
    await SecureStorage.deleteItemAsync(SECURITY_KEYS.BIOMETRIC_ENABLED);
    await SecureStorage.deleteItemAsync(SECURITY_KEYS.PIN_ATTEMPTS);
    await SecureStorage.deleteItemAsync(SECURITY_KEYS.LAST_ATTEMPT_TIME);
    setIsSetup(false);
    setWrongAttempts(0);
    setIsLocked(false);
    setLockoutTimer(0);
    setBiometricEnabled(false);
  };

  return {
    isSetup,
    wrongAttempts,
    isLocked,
    lockoutTimer,
    biometricAvailable,
    biometricEnabled,
    biometricType,
    loading,
    setupPin,
    setupSecurityQuestions,
    getSecurityQuestions,
    verifyPin,
    verifySecurityAnswers,
    resetPin,
    authenticateWithBiometric,
    enableBiometric,
    disableBiometric,
    resetAllSecurity,
    MAX_WRONG_ATTEMPTS,
  };
}

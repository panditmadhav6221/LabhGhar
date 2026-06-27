import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as api from "../api/client";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.multiGet(["token", "user"]).then((pairs) => {
      const savedToken = pairs[0][1];
      const savedUser = pairs[1][1];
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
      setLoading(false);
    });
  }, []);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    setToken(res.access_token);
    setUser(res.user);
    await AsyncStorage.setItem("token", res.access_token);
    await AsyncStorage.setItem("user", JSON.stringify(res.user));
    return res;
  };

  const signup = async (data) => {
    const res = await api.signup(data);
    setToken(res.access_token);
    setUser(res.user);
    await AsyncStorage.setItem("token", res.access_token);
    await AsyncStorage.setItem("user", JSON.stringify(res.user));
    return res;
  };

  const logout = async () => {
    setToken(null);
    setUser(null);
    await AsyncStorage.multiRemove(["token", "user"]);
  };

  const isAdmin = user && user.role === "admin";

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, isAdmin, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

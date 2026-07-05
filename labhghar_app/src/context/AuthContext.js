import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as api from "../api/client";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedAccounts, setSavedAccounts] = useState([]);

  useEffect(() => {
    AsyncStorage.multiGet(["token", "user", "saved_accounts"]).then((pairs) => {
      const savedToken = pairs[0][1];
      const savedUser = pairs[1][1];
      const savedAccountsStr = pairs[2][1];
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
      if (savedAccountsStr) {
        try {
          setSavedAccounts(JSON.parse(savedAccountsStr));
        } catch (e) {
          setSavedAccounts([]);
        }
      }
      setLoading(false);
    });
  }, []);

  const saveAccountToList = async (tokenVal, userObj) => {
    try {
      const existing = await AsyncStorage.getItem("saved_accounts");
      let accounts = existing ? JSON.parse(existing) : [];
      accounts = accounts.filter((a) => a.email !== userObj.email);
      accounts.unshift({
        token: tokenVal,
        user: userObj,
        email: userObj.email,
        name: userObj.name,
        savedAt: Date.now(),
      });
      if (accounts.length > 5) accounts = accounts.slice(0, 5);
      await AsyncStorage.setItem("saved_accounts", JSON.stringify(accounts));
      setSavedAccounts(accounts);
    } catch (e) { }
  };

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    setToken(res.access_token);
    setUser(res.user);
    await AsyncStorage.setItem("token", res.access_token);
    await AsyncStorage.setItem("user", JSON.stringify(res.user));
    await saveAccountToList(res.access_token, res.user);
    return res;
  };

  const signup = async (data) => {
    const res = await api.signup(data);
    setToken(res.access_token);
    setUser(res.user);
    await AsyncStorage.setItem("token", res.access_token);
    await AsyncStorage.setItem("user", JSON.stringify(res.user));
    await saveAccountToList(res.access_token, res.user);
    return res;
  };

  const logout = async () => {
    setToken(null);
    setUser(null);
    await AsyncStorage.multiRemove(["token", "user"]);
  };

  const switchAccount = async (account) => {
    setToken(account.token);
    setUser(account.user);
    await AsyncStorage.setItem("token", account.token);
    await AsyncStorage.setItem("user", JSON.stringify(account.user));
  };

  const removeAccount = async (email) => {
    try {
      const existing = await AsyncStorage.getItem("saved_accounts");
      let accounts = existing ? JSON.parse(existing) : [];
      accounts = accounts.filter((a) => a.email !== email);
      await AsyncStorage.setItem("saved_accounts", JSON.stringify(accounts));
      setSavedAccounts(accounts);
    } catch (e) { }
  };

  const isAdmin = user && user.role === "admin";

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, isAdmin, setUser, savedAccounts, switchAccount, removeAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

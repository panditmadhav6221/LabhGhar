import React, { useContext, useEffect, useCallback } from "react";
import { ActivityIndicator, StatusBar, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import * as SplashScreen from "expo-splash-screen";

SplashScreen.preventAutoHideAsync();

import { ThemeProvider, ThemeContext } from "./src/context/ThemeContext";
import { LanguageProvider, LanguageContext } from "./src/context/LanguageContext";
import { AuthProvider, AuthContext } from "./src/context/AuthContext";
import { NotificationsProvider } from "./src/context/NotificationsContext";

const API_BASE = "https://labhghar.onrender.com/api";

function ServerPinger() {
  useEffect(() => {
    fetch(`${API_BASE}/ping`).catch(() => {});
    const interval = setInterval(() => {
      fetch(`${API_BASE}/ping`).catch(() => {});
    }, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);
  return null;
}

import HomeScreen from "./src/screens/HomeScreen";
import LoginScreen from "./src/screens/LoginScreen";
import SignupScreen from "./src/screens/SignupScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import SchemeListScreen from "./src/screens/SchemeListScreen";
import SchemeDetailScreen from "./src/screens/SchemeDetailScreen";
import BookmarksScreen from "./src/screens/BookmarksScreen";
import ForgotPasswordScreen from "./src/screens/ForgotPasswordScreen";
import InfoScreen from "./src/screens/InfoScreen";
import DocumentTracker from "./src/screens/DocumentTracker";
import GovtUpdates from "./src/screens/GovtUpdates";
import AppInfoScreen from "./src/screens/AppInfoScreen";
import FilterScreen from "./src/screens/FilterScreen";
import PrivacyPolicyScreen from "./src/screens/PrivacyPolicyScreen";
import TermsConditionsScreen from "./src/screens/TermsConditionsScreen";
import SecuritySetupScreen from "./src/security/SecuritySetupScreen";
import SecurityVerifyScreen from "./src/security/SecurityVerifyScreen";
import ForgetPinScreen from "./src/security/ForgetPinScreen";
import NotificationsScreen from "./src/screens/NotificationsScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const { colors } = useContext(ThemeContext);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === "HomeTab") iconName = focused ? "home" : "home-outline";
          else if (route.name === "SchemesTab") iconName = focused ? "list" : "list-outline";
          else if (route.name === "BookmarksTab") iconName = focused ? "heart" : "heart-outline";
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} />
      <Tab.Screen name="SchemesTab" component={SchemeListScreen} />
      <Tab.Screen name="BookmarksTab" component={BookmarksScreen} />
    </Tab.Navigator>
  );
}

function AuthGuard({ children }) {
  const { token } = useContext(AuthContext);
  const { colors } = useContext(ThemeContext);

  if (!token) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      </Stack.Navigator>
    );
  }

  return children;
}

function AppNavigator() {
  const { colors } = useContext(ThemeContext);
  const { loading } = useContext(AuthContext);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <AuthGuard>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="SchemeList" component={SchemeListScreen} />
        <Stack.Screen name="SchemeDetail" component={SchemeDetailScreen} />
        <Stack.Screen name="Bookmarks" component={BookmarksScreen} />
        <Stack.Screen name="InfoScreen" component={InfoScreen} />
        <Stack.Screen name="DocumentTracker" component={DocumentTracker} />
        <Stack.Screen name="SecuritySetup" component={SecuritySetupScreen} />
        <Stack.Screen name="SecurityVerify" component={SecurityVerifyScreen} />
        <Stack.Screen name="ForgetPin" component={ForgetPinScreen} />
        <Stack.Screen name="GovtUpdates" component={GovtUpdates} />
        <Stack.Screen name="AppInfo" component={AppInfoScreen} />
        <Stack.Screen name="FilterScreen" component={FilterScreen} />
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
        <Stack.Screen name="TermsConditions" component={TermsConditionsScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
      </Stack.Navigator>
    </AuthGuard>
  );
}

export default function App() {
  const [appIsReady, setAppIsReady] = React.useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        await new Promise(resolve => setTimeout(resolve, 200));
      } finally {
        setAppIsReady(true);
      }
    }
    prepare();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady) {
    return null;
  }

  return (
    <SafeAreaProvider onLayout={onLayoutRootView}>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <NotificationsProvider>
              <StatusBar barStyle="light-content" backgroundColor="#000080" />
              <ServerPinger />
              <NavigationContainer>
                <AppNavigator />
              </NavigationContainer>
            </NotificationsProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

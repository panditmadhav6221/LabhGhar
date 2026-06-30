import React, { useContext } from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import { ThemeProvider, ThemeContext } from "./src/context/ThemeContext";
import { LanguageProvider, LanguageContext } from "./src/context/LanguageContext";
import { AuthProvider, AuthContext } from "./src/context/AuthContext";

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
        <Stack.Screen name="GovtUpdates" component={GovtUpdates} />
        <Stack.Screen name="AppInfo" component={AppInfoScreen} />
        <Stack.Screen name="FilterScreen" component={FilterScreen} />
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
        <Stack.Screen name="TermsConditions" component={TermsConditionsScreen} />
      </Stack.Navigator>
    </AuthGuard>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <NavigationContainer>
            <AppNavigator />
          </NavigationContainer>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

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
import EligibilityCheckerScreen from "./src/screens/EligibilityCheckerScreen";
import SearchScreen from "./src/screens/SearchScreen";
import ProfileCompletionScreen from "./src/screens/ProfileCompletionScreen";
import CategoriesScreen from "./src/screens/CategoriesScreen";
import ApplyTrackingScreen from "./src/screens/ApplyTrackingScreen";
import SettingsScreen from "./src/screens/SettingsScreen";
import CalendarScreen from "./src/screens/CalendarScreen";
import DashboardScreen from "./src/screens/DashboardScreen";
import SchemeComparisonScreen from "./src/screens/SchemeComparisonScreen";
import FeedbackScreen from "./src/screens/FeedbackScreen";
import ReferralScreen from "./src/screens/ReferralScreen";
import DownloadCenterScreen from "./src/screens/DownloadCenterScreen";
import ScholarshipTrackerScreen from "./src/screens/ScholarshipTrackerScreen";
import VersionUpdateScreen from "./src/screens/VersionUpdateScreen";
import StateDashboardScreen from "./src/screens/StateDashboardScreen";
import LifeEventScreen from "./src/screens/LifeEventScreen";
import NearbyServicesScreen from "./src/screens/NearbyServicesScreen";
import AIChatScreen from "./src/screens/AIChatScreen";
import EventDetailScreen from "./src/screens/EventDetailScreen";
import ExamResultsScreen from "./src/screens/ExamResultsScreen";
import CutoffTrackerScreen from "./src/screens/CutoffTrackerScreen";
import CertificateGuideScreen from "./src/screens/CertificateGuideScreen";
import CertificateListingScreen from "./src/screens/CertificateListingScreen";
import CertificateDetailScreen from "./src/screens/CertificateDetailScreen";
import ExamPreparationScreen from "./src/screens/ExamPreparationScreen";
import ScholarshipListingScreen from "./src/screens/ScholarshipListingScreen";
import ScholarshipDetailScreen from "./src/screens/ScholarshipDetailScreen";
import ScholarshipCalendarScreen from "./src/screens/ScholarshipCalendarScreen";
import ScholarshipProgressScreen from "./src/screens/ScholarshipProgressScreen";
import HelpSupportScreen from "./src/screens/HelpSupportScreen";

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
        <Stack.Screen name="EligibilityChecker" component={EligibilityCheckerScreen} />
        <Stack.Screen name="Search" component={SearchScreen} />
        <Stack.Screen name="ProfileCompletion" component={ProfileCompletionScreen} />
        <Stack.Screen name="Categories" component={CategoriesScreen} />
        <Stack.Screen name="ApplyTracking" component={ApplyTrackingScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="Calendar" component={CalendarScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
        <Stack.Screen name="SchemeComparison" component={SchemeComparisonScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Feedback" component={FeedbackScreen} options={{ headerShown: false }} />
        <Stack.Screen name="HelpSupport" component={HelpSupportScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Referral" component={ReferralScreen} options={{ headerShown: false }} />
        <Stack.Screen name="DownloadCenter" component={DownloadCenterScreen} options={{ headerShown: false }} />
        <Stack.Screen name="ScholarshipTracker" component={ScholarshipTrackerScreen} options={{ headerShown: false }} />
        <Stack.Screen name="VersionUpdate" component={VersionUpdateScreen} options={{ headerShown: false }} />
        <Stack.Screen name="StateDashboard" component={StateDashboardScreen} options={{ headerShown: false }} />
        <Stack.Screen name="LifeEvent" component={LifeEventScreen} options={{ headerShown: false }} />
<Stack.Screen name="NearbyServices" component={NearbyServicesScreen} options={{ headerShown: false }} />
        <Stack.Screen name="AIChat" component={AIChatScreen} options={{ headerShown: false }} />
        <Stack.Screen name="EventDetail" component={EventDetailScreen} options={{ headerShown: false }} />
        <Stack.Screen name="ExamResults" component={ExamResultsScreen} options={{ headerShown: false }} />
        <Stack.Screen name="CutoffTracker" component={CutoffTrackerScreen} options={{ headerShown: false }} />
        <Stack.Screen name="CertificateGuide" component={CertificateGuideScreen} options={{ headerShown: false }} />
        <Stack.Screen name="CertificateList" component={CertificateListingScreen} options={{ headerShown: false }} />
        <Stack.Screen name="CertificateDetail" component={CertificateDetailScreen} options={{ headerShown: false }} />
        <Stack.Screen name="ExamPreparation" component={ExamPreparationScreen} options={{ headerShown: false }} />
        <Stack.Screen name="ScholarshipList" component={ScholarshipListingScreen} options={{ headerShown: false }} />
        <Stack.Screen name="ScholarshipDetail" component={ScholarshipDetailScreen} options={{ headerShown: false }} />
        <Stack.Screen name="ScholarshipCalendar" component={ScholarshipCalendarScreen} options={{ headerShown: false }} />
        <Stack.Screen name="ScholarshipProgress" component={ScholarshipProgressScreen} options={{ headerShown: false }} />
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

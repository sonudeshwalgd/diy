import "../global.css";

import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Platform } from "react-native";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { CartProvider } from "../context/CartContext";
import { DisabledItemsProvider } from "../context/DisabledItemsContext";
import { MenuProvider } from "../context/MenuContext";
import { ActiveOrdersProvider } from "../context/ActiveOrdersContext";
import ApiLogSync from "../components/ApiLogSync";
import ActivityTrackerSync from "../components/ActivityTrackerSync";
import AppErrorBoundary from "../components/AppErrorBoundary";
import VercelAnalytics from "../components/VercelAnalytics";
import { setApiLogContext } from "../services/apiLogStore";
import { getUserToken } from "../services/userToken";
import { installAppErrorHandlers } from "../services/appErrorStore";

SplashScreen.preventAutoHideAsync();

const UTM_OPENED_AT_KEY = "utm_source_opened_at";
const UTM_MAX_AGE_MS = 60 * 60 * 1000;

function getUtmSource(url: URL): string | null {
  const utm = url.searchParams.get("utm_source");
  return utm && utm.trim() ? utm : null;
}

function handleUtmExpiryRedirect() {
  if (Platform.OS !== "web" || typeof window === "undefined") return;
  const url = new URL(window.location.href);
  const utm = getUtmSource(url);
  const now = Date.now();

  if (utm) {
    const stored = window.localStorage.getItem(UTM_OPENED_AT_KEY);
    const openedAt = stored ? Number(stored) : NaN;
    if (!stored || !Number.isFinite(openedAt)) {
      window.localStorage.setItem(UTM_OPENED_AT_KEY, String(now));
      return;
    }
    if (now - openedAt > UTM_MAX_AGE_MS) {
      window.localStorage.removeItem(UTM_OPENED_AT_KEY);
      const clean = `${url.origin}/`;
      if (clean !== window.location.href) {
        window.location.replace(clean);
      }
    }
    return;
  }

  // No utm in URL: clear stale marker so a future utm visit is tracked fresh.
  window.localStorage.removeItem(UTM_OPENED_AT_KEY);
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  useEffect(() => {
    void getUserToken()
      .then((visitorId) => setApiLogContext({ visitorId }))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  useEffect(() => installAppErrorHandlers(), []);

  useEffect(() => {
    handleUtmExpiryRedirect();
    if (Platform.OS !== "web" || typeof window === "undefined") return;
    const onFocus = () => handleUtmExpiryRedirect();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <AppErrorBoundary>
      <GestureHandlerRootView className="flex-1">
        <CartProvider>
          <MenuProvider>
            <DisabledItemsProvider>
              <ActiveOrdersProvider>
                <ApiLogSync />
                <ActivityTrackerSync />
                <VercelAnalytics />
                <StatusBar style="dark" />
                <Stack>
                  <Stack.Screen name="index" options={{ headerShown: false }} />
                  <Stack.Screen name="about" options={{ title: "About" }} />
                  <Stack.Screen name="privacy" options={{ title: "Privacy Policy" }} />
                  <Stack.Screen name="feedback" options={{ title: "Feedback", headerShown: false }} />
                  <Stack.Screen name="items/disabled" options={{ headerShown: false }} />
                  <Stack.Screen name="items/disabled/[slug]" options={{ headerShown: false }} />
                  <Stack.Screen name="items/disabled/diy_chineese" options={{ headerShown: false }} />
                  <Stack.Screen name="orders" options={{ headerShown: false }} />
                  <Stack.Screen name="orders/[slug]" options={{ headerShown: false }} />
                </Stack>
              </ActiveOrdersProvider>
            </DisabledItemsProvider>
          </MenuProvider>
        </CartProvider>
      </GestureHandlerRootView>
    </AppErrorBoundary>
  );
}

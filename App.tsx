import React, { useState } from "react";
import { View, Text, Pressable, StatusBar, StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  Home,
  Compass,
  Heart,
  CalendarCheck2,
  Route as RouteIcon,
  MapPin,
  Sun,
  Moon,
  LogOut,
  Shield,
  Store,
  Sparkles,
} from "lucide-react-native";
import { MenuItem, Stall } from "./src/types";
import { ThemeProvider, useAppTheme } from "./src/context/ThemeContext";
import { StoreProvider, useStore } from "./src/context/StoreContext";
import { can } from "./src/permissions/rbac";
import { BrandLogo } from "./src/components/BrandLogo";
import { PromoSplashModal } from "./src/components/PromoSplashModal";
import { AuthModal } from "./src/components/AuthModal";
import { LocationModal } from "./src/components/LocationModal";
import { FeedbackModal } from "./src/components/FeedbackModal";
import { PreBookingModal } from "./src/components/PreBookingModal";
import { DirectionsModal } from "./src/components/DirectionsModal";

import { HomeScreen } from "./src/screens/HomeScreen";
import { DiscoverScreen } from "./src/screens/DiscoverScreen";
import { StallDetailScreen } from "./src/screens/StallDetailScreen";
import { SavedScreen } from "./src/screens/SavedScreen";
import { BookingsScreen } from "./src/screens/BookingsScreen";
import { TrailsScreen } from "./src/screens/TrailsScreen";
import { ProducerScreen } from "./src/screens/ProducerScreen";
import { BloggerScreen } from "./src/screens/BloggerScreen";
import { AdminScreen } from "./src/screens/AdminScreen";

type RouteScreen =
  | "home"
  | "discover"
  | "saved"
  | "bookings"
  | "trails"
  | "stall"
  | "producer"
  | "blogger"
  | "admin";

function MainApp() {
  const { theme, isDark, toggleTheme } = useAppTheme();
  const { currentUser, userLocation, logout, trackAnalytics } = useStore();

  const [screen, setScreen] = useState<RouteScreen>("home");
  const [selectedStallId, setSelectedStallId] = useState<string>("stall-01");
  const [discoverQuery, setDiscoverQuery] = useState("");
  const [discoverCategory, setDiscoverCategory] = useState<string | null>(null);

  // Modals
  const [promoVisible, setPromoVisible] = useState(true);
  const [authVisible, setAuthVisible] = useState(false);
  const [locationVisible, setLocationVisible] = useState(false);
  const [feedbackState, setFeedbackState] = useState<{ stall: Stall | null; dishId?: string }>({
    stall: null,
  });
  const [bookingState, setBookingState] = useState<{ stall: Stall | null; item?: MenuItem | null }>({
    stall: null,
  });
  const [directionsStall, setDirectionsStall] = useState<Stall | null>(null);

  const openStall = (stallId: string) => {
    setSelectedStallId(stallId);
    trackAnalytics(stallId, "menu_view");
    setScreen("stall");
  };

  const navigateDiscover = (query = "", category: string | null = null) => {
    setDiscoverQuery(query);
    setDiscoverCategory(category);
    setScreen("discover");
  };

  const openDirections = (stall: Stall) => {
    trackAnalytics(stall.id, "directions");
    setDirectionsStall(stall);
  };

  const isStudioScreen = screen === "producer" || screen === "blogger" || screen === "admin";

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]} edges={["top", "bottom"]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* Public / Consumer Top Header (Hidden inside dedicated Studio consoles) */}
      {!isStudioScreen ? (
        <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
          <Pressable onPress={() => setScreen("home")}>
            <BrandLogo compact />
          </Pressable>

          <View style={styles.headerRight}>
            <Pressable
              onPress={() => setLocationVisible(true)}
              style={[styles.locChip, { backgroundColor: theme.secondary, borderColor: theme.border }]}
            >
              <MapPin size={12} color={theme.primary} />
              <Text style={[styles.locText, { color: theme.foreground }]} numberOfLines={1}>
                {userLocation.name.split(",")[0]}
              </Text>
            </Pressable>

            <Pressable
              onPress={toggleTheme}
              style={[styles.iconBtn, { backgroundColor: theme.secondary, borderColor: theme.border }]}
            >
              {isDark ? <Sun size={15} color={theme.primary} /> : <Moon size={15} color={theme.foreground} />}
            </Pressable>

            {currentUser ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                {can(currentUser, "producer:panel") ? (
                  <Pressable
                    onPress={() => setScreen("producer")}
                    style={[styles.portalBtn, { backgroundColor: theme.primary }]}
                  >
                    <Store size={12} color={theme.primaryForeground} />
                    <Text style={[styles.portalBtnText, { color: theme.primaryForeground }]}>Studio</Text>
                  </Pressable>
                ) : null}
                {can(currentUser, "blogger:panel") && currentUser.role === "blogger" ? (
                  <Pressable
                    onPress={() => setScreen("blogger")}
                    style={[styles.portalBtn, { backgroundColor: theme.primary }]}
                  >
                    <Sparkles size={12} color={theme.primaryForeground} />
                    <Text style={[styles.portalBtnText, { color: theme.primaryForeground }]}>Creator</Text>
                  </Pressable>
                ) : null}
                {can(currentUser, "admin:panel") ? (
                  <Pressable
                    onPress={() => setScreen("admin")}
                    style={[styles.portalBtn, { backgroundColor: theme.primary }]}
                  >
                    <Shield size={12} color={theme.primaryForeground} />
                    <Text style={[styles.portalBtnText, { color: theme.primaryForeground }]}>Admin</Text>
                  </Pressable>
                ) : null}

                <Pressable
                  onPress={logout}
                  style={[styles.iconBtn, { backgroundColor: theme.destructiveBg, borderColor: theme.destructive }]}
                >
                  <LogOut size={14} color={theme.destructive} />
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={() => setAuthVisible(true)}
                style={[styles.signInBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={[styles.signInText, { color: theme.primaryForeground }]}>Sign In</Text>
              </Pressable>
            )}
          </View>
        </View>
      ) : null}

      {/* Main Content Area */}
      <View style={{ flex: 1 }}>
        {screen === "home" ? (
          <HomeScreen
            onNavigateDiscover={navigateDiscover}
            onOpenStall={openStall}
            onOpenTrails={() => setScreen("trails")}
            onOpenAuth={() => setAuthVisible(true)}
          />
        ) : null}

        {screen === "discover" ? (
          <DiscoverScreen
            initialQuery={discoverQuery}
            initialCategory={discoverCategory}
            onOpenStall={openStall}
            onOpenFeedback={(stall, dishId) => setFeedbackState({ stall, dishId })}
            onOpenDirections={openDirections}
          />
        ) : null}

        {screen === "stall" ? (
          <StallDetailScreen
            stallId={selectedStallId}
            onBack={() => setScreen("discover")}
            onOpenBooking={(stall, item) => setBookingState({ stall, item })}
            onOpenDirections={openDirections}
            onOpenFeedback={(stall, dishId) => setFeedbackState({ stall, dishId })}
            onRequireAuth={() => setAuthVisible(true)}
          />
        ) : null}

        {screen === "saved" ? (
          <SavedScreen
            onOpenStall={openStall}
            onOpenFeedback={(stall, dishId) => setFeedbackState({ stall, dishId })}
            onOpenDirections={openDirections}
            onExplore={() => navigateDiscover()}
          />
        ) : null}

        {screen === "bookings" ? (
          <BookingsScreen
            onOpenStall={openStall}
            onRateStall={(stall, dishId) => setFeedbackState({ stall, dishId })}
            onExplore={() => navigateDiscover()}
          />
        ) : null}

        {screen === "trails" ? (
          <TrailsScreen
            onOpenStall={openStall}
            onRequireAuth={() => setAuthVisible(true)}
          />
        ) : null}

        {screen === "producer" ? (
          <ProducerScreen
            onOpenStorefront={openStall}
            onExitStudio={() => setScreen("home")}
          />
        ) : null}

        {screen === "blogger" ? (
          <BloggerScreen
            onOpenStall={openStall}
            onExitStudio={() => setScreen("home")}
          />
        ) : null}

        {screen === "admin" ? (
          <AdminScreen
            onOpenStall={openStall}
            onExitConsole={() => setScreen("home")}
          />
        ) : null}
      </View>

      {/* Consumer Bottom Tab Bar */}
      {!isStudioScreen ? (
        <View style={[styles.tabBar, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
          {(
            [
              { id: "home", label: "Home", Icon: Home },
              { id: "discover", label: "Discover", Icon: Compass },
              { id: "saved", label: "Saved", Icon: Heart },
              { id: "bookings", label: "Bookings", Icon: CalendarCheck2 },
              { id: "trails", label: "Trails", Icon: RouteIcon },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = screen === id || (screen === "stall" && id === "discover");
            return (
              <Pressable key={id} onPress={() => setScreen(id)} style={styles.tabItem}>
                <Icon
                  size={20}
                  color={active ? theme.primary : theme.mutedForeground}
                  strokeWidth={active ? 2.4 : 1.9}
                />
                <Text
                  style={[
                    styles.tabLabel,
                    { color: active ? theme.primary : theme.mutedForeground },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {/* Modals */}
      <PromoSplashModal
        visible={promoVisible && screen === "home"}
        onClose={() => setPromoVisible(false)}
        onExplore={() => navigateDiscover()}
      />
      <AuthModal visible={authVisible} onClose={() => setAuthVisible(false)} />
      <LocationModal visible={locationVisible} onClose={() => setLocationVisible(false)} />
      <FeedbackModal
        visible={Boolean(feedbackState.stall)}
        stall={feedbackState.stall}
        initialDishId={feedbackState.dishId}
        onClose={() => setFeedbackState({ stall: null })}
        onRequireAuth={() => {
          setFeedbackState({ stall: null });
          setAuthVisible(true);
        }}
      />
      <PreBookingModal
        visible={Boolean(bookingState.stall)}
        stall={bookingState.stall}
        initialItem={bookingState.item}
        onClose={() => setBookingState({ stall: null })}
      />
      <DirectionsModal
        visible={Boolean(directionsStall)}
        stall={directionsStall}
        onClose={() => setDirectionsStall(null)}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <StoreProvider>
          <MainApp />
        </StoreProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  locChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: 112,
  },
  locText: { fontSize: 11, fontWeight: "700" },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  signInBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10 },
  signInText: { fontSize: 12, fontWeight: "800" },
  portalBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 10,
  },
  portalBtnText: { fontSize: 11, fontWeight: "800" },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  tabItem: { flex: 1, alignItems: "center", justifyContent: "center", gap: 3 },
  tabLabel: { fontSize: 10, fontWeight: "700" },
});

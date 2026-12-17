import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  Linking,
  Share,
  StyleSheet,
} from "react-native";
import {
  ArrowLeft,
  Star,
  MapPin,
  ShieldCheck,
  CalendarCheck2,
  Navigation,
  Phone,
  MessageCircle,
  Heart,
  Share2,
  Clock,
} from "lucide-react-native";
import { MenuItem, Stall } from "../types";
import { useAppTheme } from "../context/ThemeContext";
import { useStore } from "../context/StoreContext";
import { can } from "../permissions/rbac";
import { getDistance, formatDistance, getTravelTime } from "../utils/distance";
import { DishCard } from "../components/DishCard";
import { RatingSummaryCard } from "../components/RatingSummaryCard";
import { ReviewForm } from "../components/ReviewForm";
import { ReviewList } from "../components/ReviewList";
import { usePagination, PaginationControls } from "../components/PaginationControls";

const DAYS = [
  { key: "monday", label: "Monday", jsDay: 1 },
  { key: "tuesday", label: "Tuesday", jsDay: 2 },
  { key: "wednesday", label: "Wednesday", jsDay: 3 },
  { key: "thursday", label: "Thursday", jsDay: 4 },
  { key: "friday", label: "Friday", jsDay: 5 },
  { key: "saturday", label: "Saturday", jsDay: 6 },
  { key: "sunday", label: "Sunday", jsDay: 0 },
] as const;

interface StallDetailScreenProps {
  stallId: string;
  onBack: () => void;
  onOpenBooking: (stall: Stall, item?: MenuItem) => void;
  onOpenDirections: (stall: Stall) => void;
  onOpenFeedback: (stall: Stall, dishId?: string) => void;
  onRequireAuth: () => void;
}

export function StallDetailScreen({
  stallId,
  onBack,
  onOpenBooking,
  onOpenDirections,
  onOpenFeedback,
  onRequireAuth,
}: StallDetailScreenProps) {
  const { theme } = useAppTheme();
  const { stalls, bookmarks, toggleBookmark, userLocation, currentUser } = useStore();
  const [dishFilter, setDishFilter] = useState<"all" | "veg" | "signature">("all");

  const stall = useMemo(() => stalls.find((s) => s.id === stallId), [stalls, stallId]);

  const filteredMenu = useMemo(() => {
    if (!stall) return [];
    return stall.menu.filter((m) => {
      if (dishFilter === "veg" && !m.isVeg) return false;
      if (dishFilter === "signature" && !m.isSignature) return false;
      return true;
    });
  }, [stall, dishFilter]);

  const {
    page: menuPage,
    setPage: setMenuPage,
    totalPages: menuTotalPages,
    totalItems: menuTotalItems,
    pageSize: menuPageSize,
    paginatedItems: visibleMenu,
  } = usePagination(filteredMenu, 5);

  if (!stall) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.foreground, fontWeight: "700" }}>Stall not found.</Text>
        <Pressable onPress={onBack} style={[styles.backPill, { backgroundColor: theme.primary }]}>
          <Text style={{ color: theme.primaryForeground, fontWeight: "800" }}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const dist = getDistance(userLocation.lat, userLocation.lng, stall.lat, stall.lng);
  const isBookmarked = bookmarks.includes(stall.id);
  const todayJsDay = new Date().getDay();
  const canBook = !currentUser || can(currentUser, "order:place");

  const getHoursForDay = (dayKey: string, jsDay: number) => {
    const hrs = stall.operatingHours;
    if (!hrs) return "09:00 AM - 09:00 PM";
    const direct = hrs[dayKey as keyof typeof hrs];
    if (direct) return direct;
    if (jsDay === 6 && hrs.sat) return hrs.sat;
    if (jsDay === 0 && hrs.sun) return hrs.sun;
    return hrs.weekday || "09:00 AM - 09:00 PM";
  };

  const todayMeta = DAYS.find((d) => d.jsDay === todayJsDay) || DAYS[0];
  const todayTimings = getHoursForDay(todayMeta.key, todayMeta.jsDay);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
    >
      {/* Back Row */}
      <View style={styles.topNav}>
        <Pressable
          onPress={onBack}
          style={[styles.backBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <ArrowLeft size={16} color={theme.foreground} />
          <Text style={[styles.backText, { color: theme.foreground }]}>Back</Text>
        </Pressable>
        <Text style={[styles.stallCode, { color: theme.mutedForeground }]}>{stall.uniqueCode}</Text>
      </View>

      {/* Cover Image + Status */}
      <View style={[styles.heroCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.coverWrap}>
          <Image source={{ uri: stall.coverImage || stall.image }} style={styles.coverImg} resizeMode="cover" />
          <View style={styles.badgesOverlay}>
            <View
              style={[
                styles.statusPill,
                { backgroundColor: stall.isOpen ? theme.primary : theme.destructive },
              ]}
            >
              <Text style={styles.statusPillText}>{stall.isOpen ? "OPEN TODAY" : "CLOSED"}</Text>
            </View>
            {stall.fssaiVerified ? (
              <View style={[styles.fssaiPill, { backgroundColor: theme.card }]}>
                <ShieldCheck size={12} color={theme.primary} />
                <Text style={[styles.fssaiText, { color: theme.foreground }]}>FSSAI Verified</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.heroBody}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: theme.foreground }]}>{stall.name}</Text>
            <View style={[styles.ratingBox, { backgroundColor: theme.primary }]}>
              <Star size={12} color={theme.white} fill={theme.white} />
              <Text style={styles.ratingVal}>{stall.rating.toFixed(1)}</Text>
            </View>
          </View>

          {stall.tagline ? (
            <Text style={[styles.tagline, { color: theme.mutedForeground }]}>{stall.tagline}</Text>
          ) : null}

          <View style={styles.addrRow}>
            <MapPin size={14} color={theme.primary} />
            <Text style={[styles.addr, { color: theme.mutedForeground }]}>
              {stall.address} • {formatDistance(dist)} ({getTravelTime(dist, "walk")})
            </Text>
          </View>

          {/* Primary Actions */}
          <View style={styles.actionGrid}>
            {canBook ? (
              <Pressable
                onPress={() => onOpenBooking(stall)}
                style={[styles.primaryAction, { backgroundColor: theme.primary }]}
              >
                <CalendarCheck2 size={16} color={theme.primaryForeground} />
                <Text style={[styles.primaryActionText, { color: theme.primaryForeground }]}>
                  Advance Pre-Booking
                </Text>
              </Pressable>
            ) : null}

            <View style={styles.iconActionsRow}>
              <Pressable
                onPress={() => onOpenDirections(stall)}
                style={[styles.smallBtn, { backgroundColor: theme.secondary, borderColor: theme.border }]}
              >
                <Navigation size={15} color={theme.primary} />
                <Text style={[styles.smallBtnText, { color: theme.foreground }]}>Directions</Text>
              </Pressable>
              <Pressable
                onPress={() => Linking.openURL(`tel:${stall.phone}`).catch(() => {})}
                style={[styles.smallBtn, { backgroundColor: theme.secondary, borderColor: theme.border }]}
              >
                <Phone size={15} color={theme.primary} />
                <Text style={[styles.smallBtnText, { color: theme.foreground }]}>Call</Text>
              </Pressable>
              <Pressable
                onPress={() => Linking.openURL(`https://wa.me/91${stall.phone.replace(/\D/g, "")}`).catch(() => {})}
                style={[styles.smallBtn, { backgroundColor: theme.secondary, borderColor: theme.border }]}
              >
                <MessageCircle size={15} color={theme.primary} />
                <Text style={[styles.smallBtnText, { color: theme.foreground }]}>WhatsApp</Text>
              </Pressable>
              <Pressable
                onPress={() => toggleBookmark(stall.id)}
                style={[styles.iconOnlyBtn, { backgroundColor: theme.secondary, borderColor: theme.border }]}
              >
                <Heart
                  size={16}
                  color={isBookmarked ? theme.destructive : theme.mutedForeground}
                  fill={isBookmarked ? theme.destructive : "transparent"}
                />
              </Pressable>
              <Pressable
                onPress={() =>
                  Share.share({
                    message: `Check out ${stall.name} on FoodiesLand! Address: ${stall.address}`,
                  }).catch(() => {})
                }
                style={[styles.iconOnlyBtn, { backgroundColor: theme.secondary, borderColor: theme.border }]}
              >
                <Share2 size={16} color={theme.foreground} />
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      {/* Weekly Operating Schedule (Shows Open Today + Every Day) */}
      <View style={[styles.scheduleCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.scheduleHeader}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Clock size={16} color={theme.primary} />
            <Text style={[styles.sectionTitle, { color: theme.foreground }]}>
              Weekly Operating Schedule
            </Text>
          </View>
          <View
            style={[
              styles.todayBadge,
              { backgroundColor: stall.isOpen ? theme.secondary : theme.destructiveBg },
            ]}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: "800",
                color: stall.isOpen ? theme.primary : theme.destructive,
              }}
            >
              {stall.isOpen ? "Serving Today" : "Closed Today"}
            </Text>
          </View>
        </View>

        <Text style={[styles.todayHighlight, { color: theme.primary }]}>
          Today ({todayMeta.label}): {todayTimings}
        </Text>

        <View style={styles.daysList}>
          {DAYS.map((d) => {
            const isToday = d.jsDay === todayJsDay;
            return (
              <View
                key={d.key}
                style={[
                  styles.dayRow,
                  {
                    backgroundColor: isToday ? theme.secondary : theme.background,
                    borderColor: isToday ? theme.primary : theme.border,
                  },
                ]}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: isToday ? "800" : "600",
                      color: isToday ? theme.primary : theme.foreground,
                    }}
                  >
                    {d.label}
                  </Text>
                  {isToday ? (
                    <View style={[styles.todayChip, { backgroundColor: theme.primary }]}>
                      <Text style={{ color: theme.white, fontSize: 9, fontWeight: "800" }}>TODAY</Text>
                    </View>
                  ) : null}
                </View>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: isToday ? "800" : "500",
                    color: isToday ? theme.primary : theme.mutedForeground,
                  }}
                >
                  {getHoursForDay(d.key, d.jsDay)}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Digital Menu Section (Shows description + dish ratings) */}
      <View style={styles.menuSection}>
        <View style={styles.menuHeader}>
          <Text style={[styles.sectionTitle, { color: theme.foreground }]}>
            Full Digital Menu ({filteredMenu.length})
          </Text>
          <View style={{ flexDirection: "row", gap: 6 }}>
            {(["all", "veg", "signature"] as const).map((f) => {
              const active = dishFilter === f;
              return (
                <Pressable
                  key={f}
                  onPress={() => setDishFilter(f)}
                  style={[
                    styles.filterTab,
                    {
                      backgroundColor: active ? theme.primary : theme.card,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "700",
                      color: active ? theme.primaryForeground : theme.foreground,
                    }}
                  >
                    {f === "all" ? "All" : f === "veg" ? "Veg" : "Signature"}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {visibleMenu.map((item) => (
          <DishCard
            key={item.id}
            stall={stall}
            item={item}
            canBook={canBook}
            onOpenFeedback={(dishId) => onOpenFeedback(stall, dishId)}
            onQuickBook={(dish) => onOpenBooking(stall, dish)}
          />
        ))}

        <PaginationControls
          page={menuPage}
          totalPages={menuTotalPages}
          totalItems={menuTotalItems}
          pageSize={menuPageSize}
          onPageChange={setMenuPage}
          label="dishes"
        />
      </View>

      {/* Consumer Ratings & Feedback Section */}
      <RatingSummaryCard reviews={stall.reviews || []} fallbackRating={stall.rating} />
      <ReviewForm stall={stall} onRequireAuth={onRequireAuth} />
      <ReviewList stallId={stall.id} reviews={stall.reviews || []} pageSize={5} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12 },
  backPill: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  container: { padding: 14, gap: 16, paddingBottom: 34 },
  topNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  backText: { fontSize: 13, fontWeight: "700" },
  stallCode: { fontSize: 11, fontWeight: "700" },
  heroCard: { borderRadius: 22, borderWidth: 1, overflow: "hidden" },
  coverWrap: { height: 190, position: "relative" },
  coverImg: { width: "100%", height: "100%" },
  badgesOverlay: {
    position: "absolute",
    top: 12,
    left: 12,
    flexDirection: "row",
    gap: 8,
  },
  statusPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  statusPillText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  fssaiPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  fssaiText: { fontSize: 10, fontWeight: "800" },
  heroBody: { padding: 14, gap: 10 },
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  title: { fontSize: 20, fontWeight: "900", flex: 1 },
  ratingBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  ratingVal: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  tagline: { fontSize: 13, lineHeight: 18 },
  addrRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  addr: { fontSize: 12, flex: 1 },
  actionGrid: { gap: 8, marginTop: 2 },
  primaryAction: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryActionText: { fontSize: 14, fontWeight: "800" },
  iconActionsRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  smallBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  smallBtnText: { fontSize: 12, fontWeight: "700" },
  iconOnlyBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scheduleCard: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 10 },
  scheduleHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { fontSize: 15, fontWeight: "800" },
  todayBadge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  todayHighlight: { fontSize: 12, fontWeight: "800" },
  daysList: { gap: 6 },
  dayRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  todayChip: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 999 },
  menuSection: { gap: 10 },
  menuHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  filterTab: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1 },
});

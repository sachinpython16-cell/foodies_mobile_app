import React from "react";
import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { Heart, MapPin, Star, ShieldCheck, MessageSquareQuote, Navigation, Clock } from "lucide-react-native";
import { Stall } from "../types";
import { useAppTheme } from "../context/ThemeContext";
import { getDistance, formatDistance, getTravelTime } from "../utils/distance";
import { computeRatingSummary, getDishRatingStats } from "../utils/ratingStats";

interface StallCardProps {
  stall: Stall;
  userLat: number;
  userLng: number;
  isBookmarked: boolean;
  searchQuery?: string;
  onPress: () => void;
  onToggleBookmark: () => void;
  onOpenFeedback: (initialDishId?: string) => void;
  onOpenDirections?: () => void;
}

export function StallCard({
  stall,
  userLat,
  userLng,
  isBookmarked,
  searchQuery = "",
  onPress,
  onToggleBookmark,
  onOpenFeedback,
  onOpenDirections,
}: StallCardProps) {
  const { theme } = useAppTheme();

  const dist = getDistance(userLat, userLng, stall.lat, stall.lng);
  const summary = computeRatingSummary(stall.reviews || [], stall.rating);

  const q = searchQuery.trim().toLowerCase();
  const matchedDish =
    q.length > 0
      ? stall.menu.find(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.category.toLowerCase().includes(q) ||
            m.description.toLowerCase().includes(q)
        )
      : undefined;

  const matchedDishStats = matchedDish ? getDishRatingStats(stall, matchedDish.id) : null;
  const highlightReview =
    (matchedDish
      ? (stall.reviews || []).find((r) => !r.isHidden && r.dishId === matchedDish.id)
      : undefined) || summary.positiveHighlights[0];

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
          opacity: stall.isSuspended ? 0.65 : 1,
        },
      ]}
    >
      <View style={styles.imageWrap}>
        <Image source={{ uri: stall.image }} style={styles.image} resizeMode="cover" />
        <View style={styles.topBadges}>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: stall.isOpen ? theme.primary : theme.destructive },
            ]}
          >
            <Text style={styles.statusText}>{stall.isOpen ? "OPEN NOW" : "CLOSED"}</Text>
          </View>
          {stall.fssaiVerified ? (
            <View style={[styles.verifiedBadge, { backgroundColor: theme.card }]}>
              <ShieldCheck size={12} color={theme.primary} />
              <Text style={[styles.verifiedText, { color: theme.foreground }]}>FSSAI</Text>
            </View>
          ) : null}
        </View>

        <Pressable
          onPress={(e) => {
            e.stopPropagation?.();
            onToggleBookmark();
          }}
          style={[styles.bookmarkBtn, { backgroundColor: theme.card }]}
        >
          <Heart
            size={18}
            color={isBookmarked ? theme.destructive : theme.mutedForeground}
            fill={isBookmarked ? theme.destructive : "transparent"}
          />
        </Pressable>

        <View style={[styles.ratingPill, { backgroundColor: theme.primary }]}>
          <Star size={12} color={theme.white} fill={theme.white} />
          <Text style={[styles.ratingPillText, { color: theme.white }]}>
            {summary.average.toFixed(1)}
          </Text>
          <Text style={[styles.ratingCountText, { color: theme.white }]}>
            ({summary.count})
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.foreground }]} numberOfLines={1}>
              {stall.name}
            </Text>
            <Text style={[styles.cuisine, { color: theme.mutedForeground }]} numberOfLines={1}>
              {stall.cuisine.join(" • ")} • {stall.priceRange}
            </Text>
          </View>
          {stall.queueStatus ? (
            <View
              style={[
                styles.queuePill,
                {
                  backgroundColor:
                    stall.queueStatus === "no-wait"
                      ? theme.secondary
                      : stall.queueStatus === "moderate"
                      ? theme.amberBg
                      : theme.destructiveBg,
                },
              ]}
            >
              <Clock
                size={11}
                color={
                  stall.queueStatus === "no-wait"
                    ? theme.primary
                    : stall.queueStatus === "moderate"
                    ? theme.warning
                    : theme.destructive
                }
              />
              <Text
                style={[
                  styles.queueText,
                  {
                    color:
                      stall.queueStatus === "no-wait"
                        ? theme.primary
                        : stall.queueStatus === "moderate"
                        ? theme.warning
                        : theme.destructive,
                  },
                ]}
              >
                {stall.queueStatus === "no-wait"
                  ? "No Wait"
                  : stall.queueStatus === "moderate"
                  ? "~10m Wait"
                  : "Busy"}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.metaRow}>
          <MapPin size={13} color={theme.primary} />
          <Text style={[styles.address, { color: theme.mutedForeground }]} numberOfLines={1}>
            {stall.address}
          </Text>
          <Text style={[styles.distText, { color: theme.primary }]}>
            {formatDistance(dist)} ({getTravelTime(dist, "walk")})
          </Text>
        </View>

        {/* Consumer Ratings & Feedback Preview Strip */}
        <Pressable
          onPress={(e) => {
            e.stopPropagation?.();
            onOpenFeedback(matchedDish?.id);
          }}
          style={[
            styles.feedbackBox,
            { backgroundColor: theme.secondary, borderColor: theme.border },
          ]}
        >
          <View style={styles.feedbackHeader}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flex: 1 }}>
              <MessageSquareQuote size={14} color={theme.primary} />
              <Text style={[styles.feedbackLabel, { color: theme.foreground }]} numberOfLines={1}>
                {matchedDish
                  ? `Match: ${matchedDish.name}${
                      matchedDishStats?.average ? ` • ★ ${matchedDishStats.average}` : ""
                    }`
                  : `Consumer Ratings & Feedback (${summary.count})`}
              </Text>
            </View>
            <Text style={[styles.feedbackLink, { color: theme.primary }]}>See All →</Text>
          </View>
          {highlightReview ? (
            <Text style={[styles.feedbackQuote, { color: theme.mutedForeground }]} numberOfLines={2}>
              &ldquo;{highlightReview.comment}&rdquo; —{" "}
              <Text style={{ fontWeight: "700", color: theme.foreground }}>
                {highlightReview.userName}
              </Text>
            </Text>
          ) : (
            <Text style={[styles.feedbackQuote, { color: theme.mutedForeground }]}>
              Tap to view ratings & leave food feedback.
            </Text>
          )}
        </Pressable>

        <View style={styles.footerActions}>
          <Pressable
            onPress={onPress}
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={[styles.primaryBtnText, { color: theme.primaryForeground }]}>
              View Menu & Pre-Book
            </Text>
          </Pressable>
          {onOpenDirections ? (
            <Pressable
              onPress={(e) => {
                e.stopPropagation?.();
                onOpenDirections();
              }}
              style={[
                styles.dirBtn,
                { borderColor: theme.border, backgroundColor: theme.background },
              ]}
            >
              <Navigation size={15} color={theme.primary} />
              <Text style={[styles.dirBtnText, { color: theme.foreground }]}>Route</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 14,
  },
  imageWrap: { height: 168, position: "relative" },
  image: { width: "100%", height: "100%" },
  topBadges: {
    position: "absolute",
    top: 12,
    left: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800", letterSpacing: 0.4 },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  verifiedText: { fontSize: 10, fontWeight: "700" },
  bookmarkBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  ratingPill: {
    position: "absolute",
    bottom: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  ratingPillText: { fontSize: 12, fontWeight: "800" },
  ratingCountText: { fontSize: 11, fontWeight: "600", opacity: 0.9 },
  body: { padding: 14, gap: 10 },
  titleRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  title: { fontSize: 16, fontWeight: "800" },
  cuisine: { fontSize: 12, marginTop: 2 },
  queuePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  queueText: { fontSize: 10, fontWeight: "700" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  address: { fontSize: 12, flex: 1 },
  distText: { fontSize: 11, fontWeight: "700" },
  feedbackBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    gap: 4,
  },
  feedbackHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  feedbackLabel: { fontSize: 12, fontWeight: "700", flex: 1 },
  feedbackLink: { fontSize: 11, fontWeight: "800" },
  feedbackQuote: { fontSize: 12, lineHeight: 17 },
  footerActions: { flexDirection: "row", gap: 8, alignItems: "center" },
  primaryBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: { fontSize: 13, fontWeight: "800" },
  dirBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  dirBtnText: { fontSize: 12, fontWeight: "700" },
});

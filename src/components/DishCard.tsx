import React from "react";
import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { Star, MessageSquare, Clock, Sparkles } from "lucide-react-native";
import { MenuItem, Stall } from "../types";
import { useAppTheme } from "../context/ThemeContext";
import { getDishRatingStats } from "../utils/ratingStats";

interface DishCardProps {
  stall: Stall;
  item: MenuItem;
  onOpenFeedback: (dishId: string) => void;
  onQuickBook?: (item: MenuItem) => void;
  canBook?: boolean;
}

export function DishCard({
  stall,
  item,
  onOpenFeedback,
  onQuickBook,
  canBook = true,
}: DishCardProps) {
  const { theme } = useAppTheme();
  const stats = getDishRatingStats(stall, item.id);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
          opacity: item.isSoldOut ? 0.65 : 1,
        },
      ]}
    >
      <View style={styles.topRow}>
        <Image source={{ uri: item.image }} style={styles.thumb} resizeMode="cover" />
        <View style={{ flex: 1, gap: 4 }}>
          <View style={styles.headerRow}>
            <View
              style={[
                styles.vegBox,
                { borderColor: item.isVeg ? theme.veg : theme.destructive },
              ]}
            >
              <View
                style={[
                  styles.vegDot,
                  { backgroundColor: item.isVeg ? theme.veg : theme.destructive },
                ]}
              />
            </View>
            {item.isSignature ? (
              <View style={[styles.tagPill, { backgroundColor: theme.secondary }]}>
                <Sparkles size={10} color={theme.primary} />
                <Text style={[styles.tagText, { color: theme.primary }]}>Signature</Text>
              </View>
            ) : null}
            {item.isSoldOut ? (
              <View style={[styles.tagPill, { backgroundColor: theme.destructiveBg }]}>
                <Text style={[styles.tagText, { color: theme.destructive }]}>Sold Out</Text>
              </View>
            ) : null}
          </View>

          <Text style={[styles.name, { color: theme.foreground }]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={[styles.desc, { color: theme.mutedForeground }]} numberOfLines={2}>
            {item.description}
          </Text>

          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: theme.foreground }]}>₹{item.price}</Text>
            {item.availabilityTime ? (
              <View style={styles.availWrap}>
                <Clock size={11} color={theme.mutedForeground} />
                <Text style={[styles.availText, { color: theme.mutedForeground }]}>
                  {item.availabilityTime}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      {/* Consumer Dish Rating & Feedback Bar */}
      <View
        style={[
          styles.ratingStrip,
          { backgroundColor: theme.secondary, borderColor: theme.border },
        ]}
      >
        <Pressable
          onPress={() => onOpenFeedback(item.id)}
          style={{ flex: 1, gap: 3 }}
        >
          <View style={styles.ratingStripTop}>
            <View style={[styles.starBadge, { backgroundColor: theme.primary }]}>
              <Star size={11} color={theme.white} fill={theme.white} />
              <Text style={[styles.starBadgeText, { color: theme.white }]}>
                {stats.average ? stats.average.toFixed(1) : "New"}
              </Text>
            </View>
            <Text style={[styles.reviewCount, { color: theme.foreground }]}>
              {stats.count > 0
                ? `${stats.count} consumer rating${stats.count > 1 ? "s" : ""}`
                : "No dish reviews yet"}
            </Text>
            <View style={styles.viewFeedbackBtn}>
              <MessageSquare size={12} color={theme.primary} />
              <Text style={[styles.viewFeedbackText, { color: theme.primary }]}>
                {stats.count > 0 ? "Read / Rate" : "Rate Dish"}
              </Text>
            </View>
          </View>
          {stats.latestComment ? (
            <Text style={[styles.latestQuote, { color: theme.mutedForeground }]} numberOfLines={1}>
              &ldquo;{stats.latestComment}&rdquo; — {stats.latestAuthor}
            </Text>
          ) : null}
        </Pressable>

        {onQuickBook && canBook && !item.isSoldOut ? (
          <Pressable
            onPress={() => onQuickBook(item)}
            style={[styles.bookBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={[styles.bookBtnText, { color: theme.primaryForeground }]}>+ Pre-Book</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 12,
    gap: 10,
    marginBottom: 12,
  },
  topRow: { flexDirection: "row", gap: 12 },
  thumb: { width: 88, height: 88, borderRadius: 14 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  vegBox: {
    width: 15,
    height: 15,
    borderWidth: 1.5,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  vegDot: { width: 7, height: 7, borderRadius: 4 },
  tagPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  tagText: { fontSize: 10, fontWeight: "700" },
  name: { fontSize: 15, fontWeight: "800" },
  desc: { fontSize: 12, lineHeight: 16 },
  priceRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 2 },
  price: { fontSize: 15, fontWeight: "800" },
  availWrap: { flexDirection: "row", alignItems: "center", gap: 4 },
  availText: { fontSize: 11 },
  ratingStrip: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  ratingStripTop: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  starBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  starBadgeText: { fontSize: 11, fontWeight: "800" },
  reviewCount: { fontSize: 11, fontWeight: "700" },
  viewFeedbackBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  viewFeedbackText: { fontSize: 11, fontWeight: "800" },
  latestQuote: { fontSize: 11, fontStyle: "italic" },
  bookBtn: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
  },
  bookBtnText: { fontSize: 11, fontWeight: "800" },
});

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Star, ThumbsUp } from "lucide-react-native";
import { Review } from "../types";
import { useAppTheme } from "../context/ThemeContext";
import { computeRatingSummary } from "../utils/ratingStats";

interface RatingSummaryCardProps {
  reviews: Review[];
  fallbackRating?: number;
  title?: string;
}

export function RatingSummaryCard({
  reviews,
  fallbackRating,
  title = "Consumer Ratings & Feedback",
}: RatingSummaryCardProps) {
  const { theme } = useAppTheme();
  const summary = computeRatingSummary(reviews, fallbackRating);

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <Text style={[styles.sectionTitle, { color: theme.foreground }]}>{title}</Text>

      <View style={styles.splitRow}>
        <View style={[styles.scoreBox, { backgroundColor: theme.secondary, borderColor: theme.border }]}>
          <View style={styles.scoreRow}>
            <Text style={[styles.bigScore, { color: theme.foreground }]}>
              {summary.average.toFixed(1)}
            </Text>
            <Star size={20} color={theme.primary} fill={theme.primary} />
          </View>
          <Text style={[styles.totalText, { color: theme.mutedForeground }]}>
            {summary.count} verified rating{summary.count === 1 ? "" : "s"}
          </Text>
        </View>

        <View style={styles.barsCol}>
          {([5, 4, 3, 2, 1] as const).map((star) => {
            const count = summary.counts[star];
            const pct = summary.count > 0 ? Math.round((count / summary.count) * 100) : 0;
            return (
              <View key={star} style={styles.barRow}>
                <Text style={[styles.starLabel, { color: theme.foreground }]}>{star}★</Text>
                <View style={[styles.barTrack, { backgroundColor: theme.muted }]}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${pct}%`, backgroundColor: theme.primary },
                    ]}
                  />
                </View>
                <Text style={[styles.barCount, { color: theme.mutedForeground }]}>{count}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {summary.topTags.length > 0 ? (
        <View style={styles.tagsWrap}>
          <View style={styles.tagHeader}>
            <ThumbsUp size={13} color={theme.primary} />
            <Text style={[styles.tagTitle, { color: theme.foreground }]}>Top Consumer Praise:</Text>
          </View>
          <View style={styles.chipsRow}>
            {summary.topTags.map((tag) => (
              <View key={tag} style={[styles.chip, { backgroundColor: theme.secondary, borderColor: theme.border }]}>
                <Text style={[styles.chipText, { color: theme.primary }]}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  sectionTitle: { fontSize: 15, fontWeight: "800" },
  splitRow: { flexDirection: "row", gap: 14, alignItems: "center" },
  scoreBox: {
    width: 108,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    gap: 4,
  },
  scoreRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  bigScore: { fontSize: 28, fontWeight: "900" },
  totalText: { fontSize: 11, textAlign: "center", fontWeight: "600" },
  barsCol: { flex: 1, gap: 5 },
  barRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  starLabel: { width: 22, fontSize: 11, fontWeight: "700" },
  barTrack: { flex: 1, height: 7, borderRadius: 4, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 4 },
  barCount: { width: 20, fontSize: 11, textAlign: "right", fontWeight: "600" },
  tagsWrap: { gap: 6 },
  tagHeader: { flexDirection: "row", alignItems: "center", gap: 5 },
  tagTitle: { fontSize: 12, fontWeight: "700" },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1 },
  chipText: { fontSize: 11, fontWeight: "700" },
});

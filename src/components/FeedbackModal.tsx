import React, { useState, useEffect } from "react";
import { Modal, View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { X, MessageSquareQuote } from "lucide-react-native";
import { Stall } from "../types";
import { useAppTheme } from "../context/ThemeContext";
import { getVisibleReviews } from "../utils/ratingStats";
import { RatingSummaryCard } from "./RatingSummaryCard";
import { ReviewList } from "./ReviewList";
import { ReviewForm } from "./ReviewForm";

interface FeedbackModalProps {
  visible: boolean;
  stall: Stall | null;
  initialDishId?: string;
  onClose: () => void;
  onRequireAuth: () => void;
}

export function FeedbackModal({
  visible,
  stall,
  initialDishId,
  onClose,
  onRequireAuth,
}: FeedbackModalProps) {
  const { theme } = useAppTheme();
  const [dishFilter, setDishFilter] = useState<string>(initialDishId || "");

  useEffect(() => {
    setDishFilter(initialDishId || "");
  }, [initialDishId, stall?.id]);

  if (!stall) return null;

  const filteredReviews = getVisibleReviews(stall, dishFilter || undefined);
  const selectedDishName = stall.menu.find((m) => m.id === dishFilter)?.name;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
        <View style={[styles.sheet, { backgroundColor: theme.background, borderColor: theme.border }]}>
          <View style={[styles.header, { borderBottomColor: theme.border, backgroundColor: theme.card }]}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <MessageSquareQuote size={16} color={theme.primary} />
                <Text style={[styles.title, { color: theme.foreground }]} numberOfLines={1}>
                  {stall.name}
                </Text>
              </View>
              <Text style={[styles.subtitle, { color: theme.mutedForeground }]}>
                Consumer Ratings & Food Feedback
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.secondary }]}
            >
              <X size={18} color={theme.foreground} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.body}>
            {/* Dish Filter Pills */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Pressable
                onPress={() => setDishFilter("")}
                style={[
                  styles.chip,
                  {
                    backgroundColor: dishFilter === "" ? theme.primary : theme.card,
                    borderColor: dishFilter === "" ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "700",
                    color: dishFilter === "" ? theme.primaryForeground : theme.foreground,
                  }}
                >
                  All Food ({(stall.reviews || []).filter((r) => !r.isHidden).length})
                </Text>
              </Pressable>
              {stall.menu.map((m) => {
                const active = dishFilter === m.id;
                const count = (stall.reviews || []).filter((r) => !r.isHidden && r.dishId === m.id).length;
                return (
                  <Pressable
                    key={m.id}
                    onPress={() => setDishFilter(m.id)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? theme.primary : theme.card,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "700",
                        color: active ? theme.primaryForeground : theme.foreground,
                      }}
                    >
                      {m.name} ({count})
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <RatingSummaryCard
              reviews={filteredReviews}
              fallbackRating={dishFilter ? 0 : stall.rating}
              title={
                selectedDishName
                  ? `${selectedDishName} — Dish Ratings`
                  : "Overall Food Quality & Hygiene"
              }
            />

            <ReviewForm
              stall={stall}
              initialDishId={dishFilter || undefined}
              onRequireAuth={onRequireAuth}
            />

            <ReviewList
              stallId={stall.id}
              reviews={filteredReviews}
              pageSize={4}
              emptyText={
                selectedDishName
                  ? `No reviews for ${selectedDishName} yet. Try it and share your rating!`
                  : "No reviews yet for this stall."
              }
            />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end" },
  sheet: {
    height: "88%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 10,
  },
  title: { fontSize: 16, fontWeight: "800" },
  subtitle: { fontSize: 12, marginTop: 1 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { padding: 14, gap: 14, paddingBottom: 32 },
  chips: { gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
});

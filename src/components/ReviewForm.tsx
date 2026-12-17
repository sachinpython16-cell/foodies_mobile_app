import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from "react-native";
import { Star, Send } from "lucide-react-native";
import { Stall } from "../types";
import { useAppTheme } from "../context/ThemeContext";
import { useStore } from "../context/StoreContext";
import { can } from "../permissions/rbac";

const QUICK_TAGS = [
  "Authentic Taste",
  "Super Hygienic",
  "Worth Waiting",
  "Crispy & Hot",
  "Pocket Friendly",
  "Jain Friendly",
];

interface ReviewFormProps {
  stall: Stall;
  initialDishId?: string;
  onRequireAuth: () => void;
  onSubmitted?: () => void;
}

export function ReviewForm({
  stall,
  initialDishId,
  onRequireAuth,
  onSubmitted,
}: ReviewFormProps) {
  const { theme } = useAppTheme();
  const { currentUser, addReview } = useStore();

  const [selectedDishId, setSelectedDishId] = useState<string>(initialDishId || "");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [feedbackMsg, setFeedbackMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (initialDishId) setSelectedDishId(initialDishId);
  }, [initialDishId]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = () => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (!can(currentUser, "review:write", { stallId: stall.id })) {
      setFeedbackMsg({
        ok: false,
        text: "Producers/Admins cannot submit consumer food ratings.",
      });
      return;
    }
    if (comment.trim().length < 5) {
      setFeedbackMsg({ ok: false, text: "Please share at least 5 characters about the taste or hygiene." });
      return;
    }
    const matchedDish = stall.menu.find((m) => m.id === selectedDishId);
    const res = addReview(stall.id, {
      rating,
      comment,
      tags: selectedTags,
      dishId: matchedDish?.id,
      dishName: matchedDish?.name,
    });
    if (res.ok) {
      setComment("");
      setSelectedTags([]);
      setRating(5);
      setFeedbackMsg({ ok: true, text: res.message || "Rating posted!" });
      onSubmitted?.();
    } else {
      setFeedbackMsg({ ok: false, text: res.message || "Failed to post rating." });
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <Text style={[styles.title, { color: theme.foreground }]}>Rate Food & Share Feedback</Text>

      <Text style={[styles.label, { color: theme.mutedForeground }]}>Which dish did you try? (Optional)</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dishPills}>
        <Pressable
          onPress={() => setSelectedDishId("")}
          style={[
            styles.dishChip,
            {
              backgroundColor: selectedDishId === "" ? theme.primary : theme.secondary,
              borderColor: selectedDishId === "" ? theme.primary : theme.border,
            },
          ]}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: selectedDishId === "" ? theme.primaryForeground : theme.foreground,
            }}
          >
            Overall Stall
          </Text>
        </Pressable>
        {stall.menu.map((dish) => {
          const active = selectedDishId === dish.id;
          return (
            <Pressable
              key={dish.id}
              onPress={() => setSelectedDishId(dish.id)}
              style={[
                styles.dishChip,
                {
                  backgroundColor: active ? theme.primary : theme.secondary,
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
                {dish.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={[styles.label, { color: theme.mutedForeground }]}>Your Rating</Text>
      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((s) => (
          <Pressable key={s} onPress={() => setRating(s)} style={styles.starBtn}>
            <Star
              size={26}
              color={s <= rating ? theme.primary : theme.mutedForeground}
              fill={s <= rating ? theme.primary : "transparent"}
            />
          </Pressable>
        ))}
        <Text style={[styles.ratingLabel, { color: theme.primary }]}>{rating}.0 / 5.0</Text>
      </View>

      <View style={styles.tagsWrap}>
        {QUICK_TAGS.map((tag) => {
          const active = selectedTags.includes(tag);
          return (
            <Pressable
              key={tag}
              onPress={() => toggleTag(tag)}
              style={[
                styles.tagBtn,
                {
                  backgroundColor: active ? theme.primary : theme.secondary,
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
                {tag}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <TextInput
        value={comment}
        onChangeText={setComment}
        multiline
        numberOfLines={3}
        placeholder="How was the spice level, crispiness, hygiene, and portion size?"
        placeholderTextColor={theme.mutedForeground}
        style={[
          styles.textarea,
          { color: theme.foreground, borderColor: theme.border, backgroundColor: theme.background },
        ]}
      />

      {feedbackMsg ? (
        <Text
          style={{
            fontSize: 12,
            fontWeight: "700",
            color: feedbackMsg.ok ? theme.primary : theme.destructive,
          }}
        >
          {feedbackMsg.text}
        </Text>
      ) : null}

      <Pressable
        onPress={handleSubmit}
        style={[styles.submitBtn, { backgroundColor: theme.primary }]}
      >
        <Send size={15} color={theme.primaryForeground} />
        <Text style={[styles.submitText, { color: theme.primaryForeground }]}>
          {currentUser ? "Submit Food Feedback" : "Sign In to Rate Food"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 10 },
  title: { fontSize: 15, fontWeight: "800" },
  label: { fontSize: 12, fontWeight: "600" },
  dishPills: { gap: 8, paddingVertical: 2 },
  dishChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  starsRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  starBtn: { padding: 2 },
  ratingLabel: { fontSize: 13, fontWeight: "800", marginLeft: 6 },
  tagsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  tagBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1 },
  textarea: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    minHeight: 78,
    textAlignVertical: "top",
    fontSize: 13,
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  submitText: { fontSize: 13, fontWeight: "800" },
});

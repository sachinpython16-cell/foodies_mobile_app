import React, { useState } from "react";
import { View, Text, Pressable, TextInput, StyleSheet } from "react-native";
import { Star, BadgeCheck, Utensils, Flag, Trash2, MessageCircle } from "lucide-react-native";
import { Review } from "../types";
import { useAppTheme } from "../context/ThemeContext";
import { useStore } from "../context/StoreContext";
import { can } from "../permissions/rbac";
import { usePagination, PaginationControls } from "./PaginationControls";

interface ReviewListProps {
  stallId: string;
  reviews: Review[];
  pageSize?: number;
  emptyText?: string;
}

export function ReviewList({
  stallId,
  reviews,
  pageSize = 5,
  emptyText = "No consumer reviews yet. Be the first to rate this food!",
}: ReviewListProps) {
  const { theme } = useAppTheme();
  const { currentUser, replyToReview, deleteReview, flagReview } = useStore();
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [flaggedNotice, setFlaggedNotice] = useState<string | null>(null);

  const visible = reviews.filter((r) => !r.isHidden);
  const { page, setPage, totalPages, totalItems, paginatedItems } = usePagination(visible, pageSize);

  const canReply = can(currentUser, "review:reply", { stallId });

  if (visible.length === 0) {
    return (
      <View style={[styles.emptyBox, { borderColor: theme.border, backgroundColor: theme.secondary }]}>
        <Text style={[styles.emptyText, { color: theme.mutedForeground }]}>{emptyText}</Text>
      </View>
    );
  }

  return (
    <View>
      {flaggedNotice ? (
        <View style={[styles.notice, { backgroundColor: theme.secondary, borderColor: theme.primary }]}>
          <Text style={{ fontSize: 12, color: theme.primary, fontWeight: "700" }}>{flaggedNotice}</Text>
        </View>
      ) : null}

      {paginatedItems.map((rev) => {
        const isAuthor = currentUser?.id && rev.userId === currentUser.id;
        return (
          <View
            key={rev.id}
            style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <View style={styles.headerRow}>
              <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
                <Text style={[styles.avatarText, { color: theme.white }]}>
                  {rev.userName.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.nameRow}>
                  <Text style={[styles.author, { color: theme.foreground }]}>{rev.userName}</Text>
                  {rev.isVerifiedBlogger ? (
                    <View style={[styles.badge, { backgroundColor: theme.secondary }]}>
                      <BadgeCheck size={11} color={theme.primary} />
                      <Text style={[styles.badgeText, { color: theme.primary }]}>
                        {rev.bloggerHandle || "Blogger"}
                      </Text>
                    </View>
                  ) : null}
                  {rev.isVerifiedOrder ? (
                    <View style={[styles.badge, { backgroundColor: theme.secondary }]}>
                      <Text style={[styles.badgeText, { color: theme.primary }]}>Verified Pickup</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={[styles.date, { color: theme.mutedForeground }]}>{rev.date}</Text>
              </View>
              <View style={[styles.ratingPill, { backgroundColor: theme.primary }]}>
                <Star size={11} color={theme.white} fill={theme.white} />
                <Text style={[styles.ratingText, { color: theme.white }]}>{rev.rating}.0</Text>
              </View>
            </View>

            {rev.dishName ? (
              <View style={[styles.dishTag, { backgroundColor: theme.secondary, borderColor: theme.border }]}>
                <Utensils size={11} color={theme.primary} />
                <Text style={[styles.dishTagText, { color: theme.foreground }]}>
                  Rated Dish: <Text style={{ fontWeight: "800" }}>{rev.dishName}</Text>
                </Text>
              </View>
            ) : null}

            <Text style={[styles.comment, { color: theme.foreground }]}>{rev.comment}</Text>

            {rev.tags && rev.tags.length > 0 ? (
              <View style={styles.tagsRow}>
                {rev.tags.map((t) => (
                  <View key={t} style={[styles.tagChip, { backgroundColor: theme.secondary }]}>
                    <Text style={[styles.tagChipText, { color: theme.primary }]}>#{t}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            {rev.officialReply ? (
              <View
                style={[
                  styles.replyBox,
                  { backgroundColor: theme.secondary, borderLeftColor: theme.primary },
                ]}
              >
                <Text style={[styles.replyAuthor, { color: theme.primary }]}>
                  Reply from {rev.officialReply.authorName} • {rev.officialReply.repliedAt}
                </Text>
                <Text style={[styles.replyMsg, { color: theme.foreground }]}>
                  {rev.officialReply.message}
                </Text>
              </View>
            ) : null}

            <View style={styles.actionsRow}>
              {canReply && !rev.officialReply ? (
                <Pressable
                  onPress={() => setReplyOpenId(replyOpenId === rev.id ? null : rev.id)}
                  style={styles.actionBtn}
                >
                  <MessageCircle size={13} color={theme.primary} />
                  <Text style={[styles.actionText, { color: theme.primary }]}>Reply</Text>
                </Pressable>
              ) : null}

              {isAuthor ? (
                <Pressable
                  onPress={() => deleteReview(stallId, rev.id)}
                  style={styles.actionBtn}
                >
                  <Trash2 size={13} color={theme.destructive} />
                  <Text style={[styles.actionText, { color: theme.destructive }]}>Delete</Text>
                </Pressable>
              ) : null}

              {currentUser && !isAuthor ? (
                <Pressable
                  onPress={() => {
                    const res = flagReview(stallId, rev, "Reported by community member");
                    if (res.ok) setFlaggedNotice(res.message || "Reported.");
                  }}
                  style={styles.actionBtn}
                >
                  <Flag size={13} color={theme.mutedForeground} />
                  <Text style={[styles.actionText, { color: theme.mutedForeground }]}>Report</Text>
                </Pressable>
              ) : null}
            </View>

            {replyOpenId === rev.id ? (
              <View style={styles.replyForm}>
                <TextInput
                  value={replyText}
                  onChangeText={setReplyText}
                  placeholder="Write an official stall response..."
                  placeholderTextColor={theme.mutedForeground}
                  style={[
                    styles.replyInput,
                    { color: theme.foreground, borderColor: theme.border, backgroundColor: theme.background },
                  ]}
                />
                <Pressable
                  onPress={() => {
                    if (!replyText.trim()) return;
                    replyToReview(stallId, rev.id, replyText);
                    setReplyText("");
                    setReplyOpenId(null);
                  }}
                  style={[styles.replySubmit, { backgroundColor: theme.primary }]}
                >
                  <Text style={{ color: theme.primaryForeground, fontSize: 12, fontWeight: "800" }}>
                    Post
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        );
      })}

      <PaginationControls
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setPage}
        label="reviews"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  emptyBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    alignItems: "center",
  },
  emptyText: { fontSize: 13, textAlign: "center" },
  notice: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    marginBottom: 10,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    gap: 8,
    marginBottom: 10,
  },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 14, fontWeight: "800" },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  author: { fontSize: 14, fontWeight: "800" },
  date: { fontSize: 11 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  badgeText: { fontSize: 10, fontWeight: "700" },
  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  ratingText: { fontSize: 11, fontWeight: "800" },
  dishTag: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  dishTagText: { fontSize: 11 },
  comment: { fontSize: 13, lineHeight: 19 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  tagChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  tagChipText: { fontSize: 11, fontWeight: "700" },
  replyBox: {
    borderLeftWidth: 3,
    borderRadius: 10,
    padding: 9,
    gap: 3,
  },
  replyAuthor: { fontSize: 11, fontWeight: "800" },
  replyMsg: { fontSize: 12, lineHeight: 17 },
  actionsRow: { flexDirection: "row", alignItems: "center", gap: 14, marginTop: 2 },
  actionBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  actionText: { fontSize: 11, fontWeight: "700" },
  replyForm: { flexDirection: "row", gap: 8, marginTop: 6 },
  replyInput: { flex: 1, borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7, fontSize: 12 },
  replySubmit: { paddingHorizontal: 14, borderRadius: 10, justifyContent: "center" },
});

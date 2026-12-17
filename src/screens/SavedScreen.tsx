import React, { useMemo, useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from "react-native";
import { Heart, Search } from "lucide-react-native";
import { Stall } from "../types";
import { useAppTheme } from "../context/ThemeContext";
import { useStore } from "../context/StoreContext";
import { StallCard } from "../components/StallCard";
import { usePagination, PaginationControls } from "../components/PaginationControls";

interface SavedScreenProps {
  onOpenStall: (stallId: string) => void;
  onOpenFeedback: (stall: Stall, dishId?: string) => void;
  onOpenDirections: (stall: Stall) => void;
  onExplore: () => void;
}

export function SavedScreen({
  onOpenStall,
  onOpenFeedback,
  onOpenDirections,
  onExplore,
}: SavedScreenProps) {
  const { theme } = useAppTheme();
  const { stalls, bookmarks, toggleBookmark, userLocation } = useStore();
  const [query, setQuery] = useState("");

  const savedStalls = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stalls.filter((s) => {
      if (!bookmarks.includes(s.id) || s.isSuspended) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.cuisine.some((c) => c.toLowerCase().includes(q)) ||
        s.menu.some((m) => m.name.toLowerCase().includes(q))
      );
    });
  }, [stalls, bookmarks, query]);

  const { page, setPage, totalPages, totalItems, pageSize, paginatedItems } = usePagination(
    savedStalls,
    4
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
    >
      <View style={[styles.headerCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.titleRow}>
          <View style={[styles.iconCircle, { backgroundColor: theme.secondary }]}>
            <Heart size={18} color={theme.primary} fill={theme.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.foreground }]}>Saved Stalls</Text>
            <Text style={[styles.subtitle, { color: theme.mutedForeground }]}>
              {bookmarks.length} favorite street food spot{bookmarks.length === 1 ? "" : "s"} bookmarked
            </Text>
          </View>
        </View>

        <View style={[styles.searchBox, { backgroundColor: theme.background, borderColor: theme.border }]}>
          <Search size={16} color={theme.mutedForeground} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Filter your saved stalls or dishes..."
            placeholderTextColor={theme.mutedForeground}
            style={[styles.searchInput, { color: theme.foreground }]}
          />
        </View>
      </View>

      {paginatedItems.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Heart size={36} color={theme.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: theme.foreground }]}>No Saved Stalls Yet</Text>
          <Text style={[styles.emptySub, { color: theme.mutedForeground }]}>
            Tap the heart icon on any street food stall to save it here for quick pickup & route access.
          </Text>
          <Pressable
            onPress={onExplore}
            style={[styles.exploreBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={[styles.exploreBtnText, { color: theme.primaryForeground }]}>
              Discover Stalls Nearby
            </Text>
          </Pressable>
        </View>
      ) : (
        paginatedItems.map((stall) => (
          <StallCard
            key={stall.id}
            stall={stall}
            userLat={userLocation.lat}
            userLng={userLocation.lng}
            isBookmarked
            searchQuery={query}
            onPress={() => onOpenStall(stall.id)}
            onToggleBookmark={() => toggleBookmark(stall.id)}
            onOpenFeedback={(dishId) => onOpenFeedback(stall, dishId)}
            onOpenDirections={() => onOpenDirections(stall)}
          />
        ))
      )}

      <PaginationControls
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setPage}
        label="saved stalls"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 14, gap: 14, paddingBottom: 30 },
  headerCard: { borderRadius: 20, borderWidth: 1, padding: 14, gap: 12 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 18, fontWeight: "800" },
  subtitle: { fontSize: 12 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13 },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: { fontSize: 16, fontWeight: "800" },
  emptySub: { fontSize: 12, textAlign: "center", lineHeight: 18 },
  exploreBtn: { paddingHorizontal: 18, paddingVertical: 11, borderRadius: 12, marginTop: 4 },
  exploreBtnText: { fontSize: 13, fontWeight: "800" },
});

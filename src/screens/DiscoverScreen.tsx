import React, { useState, useMemo, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Search, SlidersHorizontal, Star, X } from "lucide-react-native";
import { Stall } from "../types";
import { useAppTheme } from "../context/ThemeContext";
import { useStore } from "../context/StoreContext";
import { getDistance } from "../utils/distance";
import { FOOD_CATEGORIES } from "../utils/categories";
import { StallCard } from "../components/StallCard";
import { usePagination, PaginationControls } from "../components/PaginationControls";

interface DiscoverScreenProps {
  initialQuery?: string;
  initialCategory?: string | null;
  onOpenStall: (stallId: string) => void;
  onOpenFeedback: (stall: Stall, dishId?: string) => void;
  onOpenDirections: (stall: Stall) => void;
}

export function DiscoverScreen({
  initialQuery = "",
  initialCategory = null,
  onOpenStall,
  onOpenFeedback,
  onOpenDirections,
}: DiscoverScreenProps) {
  const { theme } = useAppTheme();
  const { stalls, bookmarks, toggleBookmark, userLocation } = useStore();

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(initialCategory);
  const [openOnly, setOpenOnly] = useState(false);
  const [vegOnly, setVegOnly] = useState(false);
  const [jainOnly, setJainOnly] = useState(false);
  const [highRatingOnly, setHighRatingOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"distance" | "rating">("distance");

  useEffect(() => {
    setQuery(initialQuery);
    setSelectedCategory(initialCategory);
  }, [initialQuery, initialCategory]);

  const filteredStalls = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = stalls.filter((s) => {
      if (s.isSuspended) return false;
      if (openOnly && !s.isOpen) return false;
      if (jainOnly && !s.isJainFriendly) return false;
      if (highRatingOnly && s.rating < 4.5) return false;
      if (vegOnly && !s.menu.some((m) => m.isVeg)) return false;

      if (selectedCategory) {
        const cat = selectedCategory.toLowerCase();
        const catMatch =
          s.cuisine.some((c) => c.toLowerCase().includes(cat)) ||
          s.menu.some(
            (m) =>
              m.name.toLowerCase().includes(cat) ||
              m.category.toLowerCase().includes(cat)
          );
        if (!catMatch) return false;
      }

      if (q.length > 0) {
        const textMatch =
          s.name.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q) ||
          s.cuisine.some((c) => c.toLowerCase().includes(q)) ||
          s.menu.some(
            (m) =>
              m.name.toLowerCase().includes(q) ||
              m.category.toLowerCase().includes(q) ||
              m.description.toLowerCase().includes(q)
          );
        if (!textMatch) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "rating") return b.rating - a.rating;
      const distA = getDistance(userLocation.lat, userLocation.lng, a.lat, a.lng);
      const distB = getDistance(userLocation.lat, userLocation.lng, b.lat, b.lng);
      return distA - distB;
    });
  }, [stalls, query, selectedCategory, openOnly, vegOnly, jainOnly, highRatingOnly, sortBy, userLocation]);

  const { page, setPage, totalPages, totalItems, pageSize, paginatedItems } = usePagination(
    filteredStalls,
    4
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
    >
      {/* Search Bar */}
      <View style={[styles.searchBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Search size={18} color={theme.primary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search dish or stall (see ratings & feedback)..."
          placeholderTextColor={theme.mutedForeground}
          style={[styles.searchInput, { color: theme.foreground }]}
        />
        {query.length > 0 ? (
          <Pressable onPress={() => setQuery("")}>
            <X size={16} color={theme.mutedForeground} />
          </Pressable>
        ) : null}
      </View>

      {/* Filter Pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsRow}>
        {[
          { label: "Open Now", active: openOnly, toggle: () => setOpenOnly(!openOnly) },
          { label: "Pure Veg", active: vegOnly, toggle: () => setVegOnly(!vegOnly) },
          { label: "Jain Friendly", active: jainOnly, toggle: () => setJainOnly(!jainOnly) },
          { label: "4.5★+ Rated", active: highRatingOnly, toggle: () => setHighRatingOnly(!highRatingOnly) },
        ].map((pill) => (
          <Pressable
            key={pill.label}
            onPress={pill.toggle}
            style={[
              styles.filterPill,
              {
                backgroundColor: pill.active ? theme.primary : theme.card,
                borderColor: pill.active ? theme.primary : theme.border,
              },
            ]}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: "700",
                color: pill.active ? theme.primaryForeground : theme.foreground,
              }}
            >
              {pill.label}
            </Text>
          </Pressable>
        ))}

        <Pressable
          onPress={() => setSortBy(sortBy === "distance" ? "rating" : "distance")}
          style={[styles.filterPill, { backgroundColor: theme.secondary, borderColor: theme.border }]}
        >
          <SlidersHorizontal size={12} color={theme.primary} />
          <Text style={{ fontSize: 12, fontWeight: "700", color: theme.primary }}>
            Sort: {sortBy === "distance" ? "Nearest" : "Top Rated"}
          </Text>
        </Pressable>
      </ScrollView>

      {/* Quick Category Pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsRow}>
        <Pressable
          onPress={() => setSelectedCategory(null)}
          style={[
            styles.catPill,
            {
              backgroundColor: selectedCategory === null ? theme.primary : theme.secondary,
              borderColor: selectedCategory === null ? theme.primary : theme.border,
            },
          ]}
        >
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              color: selectedCategory === null ? theme.primaryForeground : theme.foreground,
            }}
          >
            All Categories
          </Text>
        </Pressable>
        {FOOD_CATEGORIES.map((c) => {
          const active = selectedCategory === c.label;
          return (
            <Pressable
              key={c.id}
              onPress={() => setSelectedCategory(active ? null : c.label)}
              style={[
                styles.catPill,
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
                {c.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.resultHeader}>
        <Text style={[styles.resultCount, { color: theme.foreground }]}>
          {filteredStalls.length} Verified Stalls Nearby
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Star size={12} color={theme.primary} fill={theme.primary} />
          <Text style={{ fontSize: 11, color: theme.mutedForeground }}>
            Tap ratings strip on any card to read feedback
          </Text>
        </View>
      </View>

      {paginatedItems.length === 0 ? (
        <View style={[styles.emptyBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.emptyTitle, { color: theme.foreground }]}>No matching stalls found</Text>
          <Text style={[styles.emptySub, { color: theme.mutedForeground }]}>
            Try clearing your search or category filters.
          </Text>
        </View>
      ) : (
        paginatedItems.map((stall) => (
          <StallCard
            key={stall.id}
            stall={stall}
            userLat={userLocation.lat}
            userLng={userLocation.lng}
            isBookmarked={bookmarks.includes(stall.id)}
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
        label="stalls"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 14, gap: 12, paddingBottom: 30 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    height: 46,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13 },
  pillsRow: { gap: 8 },
  filterPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  catPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  resultHeader: { gap: 2 },
  resultCount: { fontSize: 15, fontWeight: "800" },
  emptyBox: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 6,
  },
  emptyTitle: { fontSize: 15, fontWeight: "800" },
  emptySub: { fontSize: 12 },
});

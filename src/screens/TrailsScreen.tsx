import React, { useMemo, useState } from "react";
import { View, Text, Image, TextInput, Pressable, ScrollView, StyleSheet } from "react-native";
import { Route as RouteIcon, Bookmark, Heart, Sparkles, Video } from "lucide-react-native";
import { useAppTheme } from "../context/ThemeContext";
import { useStore } from "../context/StoreContext";
import { can } from "../permissions/rbac";
import { usePagination, PaginationControls } from "../components/PaginationControls";

interface TrailsScreenProps {
  onOpenStall: (stallId: string) => void;
  onRequireAuth: () => void;
}

export function TrailsScreen({ onOpenStall, onRequireAuth }: TrailsScreenProps) {
  const { theme } = useAppTheme();
  const { trails, reels, stalls, currentUser, saveTrail, likeReel, applyAsBlogger } = useStore();

  const [cityFilter, setCityFilter] = useState("All");
  const [applyOpen, setApplyOpen] = useState(false);
  const [handle, setHandle] = useState("");
  const [city, setCity] = useState("Ahmedabad");
  const [bio, setBio] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const publishedTrails = useMemo(() => {
    return trails.filter(
      (t) => t.status === "published" && (cityFilter === "All" || t.city === cityFilter)
    );
  }, [trails, cityFilter]);

  const publishedReels = useMemo(
    () => reels.filter((r) => r.status === "published"),
    [reels]
  );

  const cities = useMemo(
    () => ["All", ...Array.from(new Set(trails.map((t) => t.city)))],
    [trails]
  );

  const { page, setPage, totalPages, totalItems, pageSize, paginatedItems } = usePagination(
    publishedTrails,
    4
  );

  const submitApplication = () => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    const res = applyAsBlogger({ handle, city, bio });
    setNotice(res.message || "Submitted.");
    if (res.ok) {
      setApplyOpen(false);
      setHandle("");
      setBio("");
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
    >
      <View style={[styles.headerCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.titleRow}>
          <View style={[styles.iconBox, { backgroundColor: theme.secondary }]}>
            <RouteIcon size={18} color={theme.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.foreground }]}>Food Trails & Reels</Text>
            <Text style={[styles.subtitle, { color: theme.mutedForeground }]}>
              Multi-stop street food walks curated by verified creators.
            </Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {cities.map((c) => {
            const active = cityFilter === c;
            return (
              <Pressable
                key={c}
                onPress={() => setCityFilter(c)}
                style={[
                  styles.cityChip,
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
                  {c}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Food Reels Horizontal Carousel */}
      <View style={styles.section}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Video size={16} color={theme.primary} />
          <Text style={[styles.sectionTitle, { color: theme.foreground }]}>Verified Creator Reels</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {publishedReels.map((reel) => (
            <Pressable
              key={reel.id}
              onPress={() => onOpenStall(reel.stallId)}
              style={[styles.reelCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <Image source={{ uri: reel.mediaUrl }} style={styles.reelImg} resizeMode="cover" />
              <View style={styles.reelBody}>
                <Text style={[styles.reelTitle, { color: theme.foreground }]} numberOfLines={2}>
                  {reel.title}
                </Text>
                <Text style={[styles.reelStall, { color: theme.primary }]} numberOfLines={1}>
                  {reel.stallName}
                </Text>
                <View style={styles.reelFooter}>
                  <Text style={[styles.reelAuthor, { color: theme.mutedForeground }]} numberOfLines={1}>
                    {reel.authorHandle || reel.authorName}
                  </Text>
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation?.();
                      likeReel(reel.id);
                    }}
                    style={styles.likePill}
                  >
                    <Heart size={12} color={theme.destructive} fill={theme.destructive} />
                    <Text style={[styles.likeText, { color: theme.foreground }]}>{reel.likes}</Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Trails List */}
      <Text style={[styles.sectionTitle, { color: theme.foreground }]}>Curated Walking Trails</Text>
      {paginatedItems.map((trail) => (
        <View
          key={trail.id}
          style={[styles.trailCard, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <View style={styles.trailTop}>
            <View style={[styles.badge, { backgroundColor: theme.secondary }]}>
              <Text style={[styles.badgeText, { color: theme.primary }]}>{trail.city}</Text>
            </View>
            <Text style={[styles.trailStats, { color: theme.mutedForeground }]}>
              {trail.walkMinutes} min walk • ₹{trail.estimatedBudgetInr}
            </Text>
          </View>

          <Text style={[styles.trailTitle, { color: theme.foreground }]}>{trail.title}</Text>
          <Text style={[styles.trailDesc, { color: theme.mutedForeground }]}>{trail.description}</Text>

          <View style={styles.stopsWrap}>
            {trail.stallIds.map((sid, idx) => {
              const st = stalls.find((s) => s.id === sid);
              if (!st) return null;
              return (
                <Pressable
                  key={sid}
                  onPress={() => onOpenStall(sid)}
                  style={[styles.stopChip, { backgroundColor: theme.background, borderColor: theme.border }]}
                >
                  <Text style={[styles.stopText, { color: theme.foreground }]}>
                    {idx + 1}. {st.name} →
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.trailFooter}>
            <Text style={[styles.authorText, { color: theme.primary }]}>
              {trail.authorName} ({trail.authorHandle})
            </Text>
            <Pressable
              onPress={() => saveTrail(trail.id)}
              style={[styles.saveBtn, { backgroundColor: theme.secondary, borderColor: theme.border }]}
            >
              <Bookmark size={13} color={theme.primary} />
              <Text style={[styles.saveText, { color: theme.primary }]}>Save ({trail.saves})</Text>
            </Pressable>
          </View>
        </View>
      ))}

      <PaginationControls
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setPage}
        label="trails"
      />

      {/* Apply as Verified Blogger */}
      {!currentUser || can(currentUser, "blogger:apply") ? (
        <View style={[styles.applyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Sparkles size={18} color={theme.primary} />
            <Text style={[styles.applyTitle, { color: theme.foreground }]}>
              Become a Verified Food Blogger
            </Text>
          </View>
          <Text style={[styles.applySub, { color: theme.mutedForeground }]}>
            Curate Food Trails and publish Verified Creator reviews on street food stalls.
          </Text>
          {notice ? (
            <Text style={{ fontSize: 12, fontWeight: "700", color: theme.primary }}>{notice}</Text>
          ) : null}

          {applyOpen ? (
            <View style={{ gap: 8 }}>
              <TextInput
                value={handle}
                onChangeText={setHandle}
                placeholder="Creator handle (e.g. @ahmedabad_eats)"
                placeholderTextColor={theme.mutedForeground}
                style={[styles.input, { borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
              />
              <TextInput
                value={city}
                onChangeText={setCity}
                placeholder="Home City"
                placeholderTextColor={theme.mutedForeground}
                style={[styles.input, { borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
              />
              <TextInput
                value={bio}
                onChangeText={setBio}
                multiline
                placeholder="Why do you love street food?"
                placeholderTextColor={theme.mutedForeground}
                style={[styles.input, { height: 68, borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
              />
              <Pressable
                onPress={submitApplication}
                style={[styles.applyBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={{ color: theme.primaryForeground, fontWeight: "800", fontSize: 13 }}>
                  Submit Application
                </Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => (currentUser ? setApplyOpen(true) : onRequireAuth())}
              style={[styles.applyBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={{ color: theme.primaryForeground, fontWeight: "800", fontSize: 13 }}>
                {currentUser ? "Apply Now" : "Sign In to Apply"}
              </Text>
            </Pressable>
          )}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 14, gap: 14, paddingBottom: 32 },
  headerCard: { borderRadius: 20, borderWidth: 1, padding: 14, gap: 12 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconBox: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 18, fontWeight: "800" },
  subtitle: { fontSize: 12 },
  cityChip: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 15, fontWeight: "800" },
  reelCard: { width: 176, borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  reelImg: { width: "100%", height: 112 },
  reelBody: { padding: 10, gap: 4 },
  reelTitle: { fontSize: 12, fontWeight: "800" },
  reelStall: { fontSize: 11, fontWeight: "700" },
  reelFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 2 },
  reelAuthor: { fontSize: 10, flex: 1 },
  likePill: { flexDirection: "row", alignItems: "center", gap: 3 },
  likeText: { fontSize: 11, fontWeight: "700" },
  trailCard: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 8 },
  trailTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  badgeText: { fontSize: 10, fontWeight: "800" },
  trailStats: { fontSize: 11, fontWeight: "600" },
  trailTitle: { fontSize: 16, fontWeight: "800" },
  trailDesc: { fontSize: 12, lineHeight: 18 },
  stopsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  stopChip: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 10, borderWidth: 1 },
  stopText: { fontSize: 11, fontWeight: "700" },
  trailFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  authorText: { fontSize: 11, fontWeight: "700" },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  saveText: { fontSize: 11, fontWeight: "800" },
  applyCard: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 10 },
  applyTitle: { fontSize: 15, fontWeight: "800" },
  applySub: { fontSize: 12 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, height: 42, fontSize: 13 },
  applyBtn: { paddingVertical: 11, borderRadius: 12, alignItems: "center" },
});

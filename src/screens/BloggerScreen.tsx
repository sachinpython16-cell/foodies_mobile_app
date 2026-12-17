import React, { useMemo, useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from "react-native";
import { Sparkles, Route as RouteIcon, Video, BarChart3, Check } from "lucide-react-native";
import { useAppTheme } from "../context/ThemeContext";
import { useStore } from "../context/StoreContext";
import { usePagination, PaginationControls } from "../components/PaginationControls";

type BloggerTab = "overview" | "trail" | "reel" | "analytics";

interface BloggerScreenProps {
  onOpenStall: (stallId: string) => void;
  onExitStudio: () => void;
}

export function BloggerScreen({ onOpenStall, onExitStudio }: BloggerScreenProps) {
  const { theme } = useAppTheme();
  const { stalls, trails, reels, currentUser, publishTrail, publishReel } = useStore();

  const [tab, setTab] = useState<BloggerTab>("overview");
  const [notice, setNotice] = useState<string | null>(null);

  // Publish Trail Form
  const [trailTitle, setTrailTitle] = useState("");
  const [trailCity, setTrailCity] = useState("Ahmedabad");
  const [trailDesc, setTrailDesc] = useState("");
  const [trailMins, setTrailMins] = useState("60");
  const [trailBudget, setTrailBudget] = useState("250");
  const [selectedStallIds, setSelectedStallIds] = useState<string[]>(["stall-01", "stall-06"]);

  // Publish Reel Form
  const [reelTitle, setReelTitle] = useState("");
  const [reelCaption, setReelCaption] = useState("");
  const [reelStallId, setReelStallId] = useState(stalls[0]?.id || "stall-01");
  const [reelDish, setReelDish] = useState("");

  const myTrails = useMemo(() => trails.filter((t) => t.status === "published"), [trails]);
  const myReels = useMemo(() => reels.filter((r) => r.status === "published"), [reels]);

  const {
    page: trailPage,
    setPage: setTrailPage,
    totalPages: trailTotalPages,
    totalItems: trailTotalItems,
    pageSize: trailPageSize,
    paginatedItems: visibleTrails,
  } = usePagination(myTrails, 4);

  const toggleStop = (sid: string) => {
    setSelectedStallIds((prev) =>
      prev.includes(sid) ? prev.filter((id) => id !== sid) : [...prev, sid]
    );
  };

  const handlePublishTrail = () => {
    if (!trailTitle.trim() || selectedStallIds.length < 2) {
      setNotice("Enter a title and select at least 2 stall stops.");
      return;
    }
    const res = publishTrail({
      title: trailTitle.trim(),
      description: trailDesc.trim() || "Curated street food trail.",
      city: trailCity.trim() || "Ahmedabad",
      stallIds: selectedStallIds,
      walkMinutes: parseInt(trailMins, 10) || 45,
      estimatedBudgetInr: parseInt(trailBudget, 10) || 200,
    });
    setNotice(res.message || "Trail published!");
    if (res.ok) {
      setTrailTitle("");
      setTrailDesc("");
      setTab("overview");
    }
  };

  const handlePublishReel = () => {
    const targetStall = stalls.find((s) => s.id === reelStallId) || stalls[0];
    if (!reelTitle.trim() || !targetStall) {
      setNotice("Enter a reel title.");
      return;
    }
    const res = publishReel({
      title: reelTitle.trim(),
      caption: reelCaption.trim() || "Fresh street food reel.",
      mediaUrl: targetStall.image,
      stallId: targetStall.id,
      stallName: targetStall.name,
      dishName: reelDish.trim() || targetStall.menu[0]?.name,
      authorHandle: currentUser?.handle,
      isVerifiedBlogger: true,
    });
    setNotice(res.message || "Reel published!");
    if (res.ok) {
      setReelTitle("");
      setReelCaption("");
      setTab("overview");
    }
  };

  const totalViews = myReels.reduce((sum, r) => sum + r.views, 0);
  const totalSaves = myTrails.reduce((sum, t) => sum + t.saves, 0);

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={[styles.studioBar, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <View style={styles.studioTopRow}>
          <View style={[styles.studioBadge, { backgroundColor: theme.secondary }]}>
            <Sparkles size={13} color={theme.primary} />
            <Text style={[styles.studioBadgeText, { color: theme.primary }]}>BLOGGER STUDIO</Text>
          </View>
          <Text style={[styles.handleText, { color: theme.foreground }]}>
            {currentUser?.handle || currentUser?.name || "Verified Creator"}
          </Text>
          <Pressable
            onPress={onExitStudio}
            style={[styles.exitBtn, { borderColor: theme.border, backgroundColor: theme.background }]}
          >
            <Text style={{ fontSize: 11, fontWeight: "700", color: theme.mutedForeground }}>
              Public View
            </Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {(
            [
              { id: "overview", label: "Overview" },
              { id: "trail", label: "+ Publish Trail" },
              { id: "reel", label: "+ Publish Reel" },
              { id: "analytics", label: "Creator Analytics" },
            ] as { id: BloggerTab; label: string }[]
          ).map((t) => {
            const active = tab === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => setTab(t.id)}
                style={[
                  styles.subTab,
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
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {notice ? (
          <View style={[styles.notice, { backgroundColor: theme.secondary, borderColor: theme.primary }]}>
            <Text style={{ color: theme.primary, fontSize: 12, fontWeight: "700" }}>{notice}</Text>
          </View>
        ) : null}

        {tab === "overview" ? (
          <>
            <View style={styles.kpiRow}>
              <View style={[styles.kpiCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={[styles.kpiVal, { color: theme.primary }]}>{totalViews}</Text>
                <Text style={[styles.kpiLabel, { color: theme.mutedForeground }]}>Reel Views</Text>
              </View>
              <View style={[styles.kpiCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={[styles.kpiVal, { color: theme.primary }]}>{totalSaves}</Text>
                <Text style={[styles.kpiLabel, { color: theme.mutedForeground }]}>Trail Saves</Text>
              </View>
            </View>

            <Text style={[styles.sectionTitle, { color: theme.foreground }]}>Published Food Trails</Text>
            {visibleTrails.map((t) => (
              <View key={t.id} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={[styles.cardTitle, { color: theme.foreground }]}>{t.title}</Text>
                <Text style={{ fontSize: 12, color: theme.mutedForeground }}>
                  {t.city} • {t.stallIds.length} Stops • {t.saves} Saves
                </Text>
                <Pressable onPress={() => onOpenStall(t.stallIds[0])}>
                  <Text style={{ fontSize: 12, fontWeight: "700", color: theme.primary }}>
                    Inspect First Stop →
                  </Text>
                </Pressable>
              </View>
            ))}

            <PaginationControls
              page={trailPage}
              totalPages={trailTotalPages}
              totalItems={trailTotalItems}
              pageSize={trailPageSize}
              onPageChange={setTrailPage}
              label="trails"
            />
          </>
        ) : null}

        {tab === "trail" ? (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <RouteIcon size={16} color={theme.primary} />
              <Text style={[styles.cardTitle, { color: theme.foreground }]}>Curate a New Food Trail</Text>
            </View>
            <TextInput
              value={trailTitle}
              onChangeText={setTrailTitle}
              placeholder="Trail Title (e.g. Old City Morning Crunch)"
              placeholderTextColor={theme.mutedForeground}
              style={[styles.input, { borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
            />
            <View style={{ flexDirection: "row", gap: 8 }}>
              <TextInput
                value={trailCity}
                onChangeText={setTrailCity}
                placeholder="City"
                placeholderTextColor={theme.mutedForeground}
                style={[styles.input, { flex: 1, borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
              />
              <TextInput
                value={trailMins}
                onChangeText={setTrailMins}
                placeholder="Walk Mins"
                keyboardType="numeric"
                placeholderTextColor={theme.mutedForeground}
                style={[styles.input, { flex: 1, borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
              />
              <TextInput
                value={trailBudget}
                onChangeText={setTrailBudget}
                placeholder="₹ Budget"
                keyboardType="numeric"
                placeholderTextColor={theme.mutedForeground}
                style={[styles.input, { flex: 1, borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
              />
            </View>
            <TextInput
              value={trailDesc}
              onChangeText={setTrailDesc}
              multiline
              placeholder="Describe the flavors, timing, and walking route..."
              placeholderTextColor={theme.mutedForeground}
              style={[styles.input, { height: 70, borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
            />

            <Text style={{ fontSize: 12, fontWeight: "700", color: theme.mutedForeground }}>
              Select Stall Stops ({selectedStallIds.length} chosen)
            </Text>
            <View style={{ gap: 6 }}>
              {stalls.slice(0, 6).map((s) => {
                const picked = selectedStallIds.includes(s.id);
                return (
                  <Pressable
                    key={s.id}
                    onPress={() => toggleStop(s.id)}
                    style={[
                      styles.stopPick,
                      {
                        backgroundColor: picked ? theme.secondary : theme.background,
                        borderColor: picked ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: 12, fontWeight: "700", color: theme.foreground }}>
                      {s.name}
                    </Text>
                    {picked ? <Check size={15} color={theme.primary} /> : null}
                  </Pressable>
                );
              })}
            </View>

            <Pressable onPress={handlePublishTrail} style={[styles.submitBtn, { backgroundColor: theme.primary }]}>
              <Text style={{ color: theme.primaryForeground, fontWeight: "800", fontSize: 13 }}>
                Publish Food Trail
              </Text>
            </Pressable>
          </View>
        ) : null}

        {tab === "reel" ? (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Video size={16} color={theme.primary} />
              <Text style={[styles.cardTitle, { color: theme.foreground }]}>Publish Food Reel</Text>
            </View>
            <TextInput
              value={reelTitle}
              onChangeText={setReelTitle}
              placeholder="Reel Title"
              placeholderTextColor={theme.mutedForeground}
              style={[styles.input, { borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
            />
            <TextInput
              value={reelDish}
              onChangeText={setReelDish}
              placeholder="Featured Dish Name"
              placeholderTextColor={theme.mutedForeground}
              style={[styles.input, { borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
            />
            <TextInput
              value={reelCaption}
              onChangeText={setReelCaption}
              multiline
              placeholder="Reel caption..."
              placeholderTextColor={theme.mutedForeground}
              style={[styles.input, { height: 70, borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {stalls.slice(0, 5).map((s) => {
                const active = reelStallId === s.id;
                return (
                  <Pressable
                    key={s.id}
                    onPress={() => setReelStallId(s.id)}
                    style={[
                      styles.subTab,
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
                      {s.name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <Pressable onPress={handlePublishReel} style={[styles.submitBtn, { backgroundColor: theme.primary }]}>
              <Text style={{ color: theme.primaryForeground, fontWeight: "800", fontSize: 13 }}>
                Publish Creator Reel
              </Text>
            </Pressable>
          </View>
        ) : null}

        {tab === "analytics" ? (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <BarChart3 size={16} color={theme.primary} />
              <Text style={[styles.cardTitle, { color: theme.foreground }]}>
                Creator Engagement Metrics
              </Text>
            </View>
            {myReels.map((r) => {
              const pct = Math.min(100, Math.max(20, Math.round((r.likes / Math.max(1, r.views)) * 200)));
              return (
                <View key={r.id} style={{ gap: 4 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ fontSize: 12, fontWeight: "700", color: theme.foreground }} numberOfLines={1}>
                      {r.title}
                    </Text>
                    <Text style={{ fontSize: 11, color: theme.mutedForeground }}>
                      {r.views} views • {r.likes} likes
                    </Text>
                  </View>
                  <View style={[styles.barTrack, { backgroundColor: theme.muted }]}>
                    <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: theme.primary }]} />
                  </View>
                </View>
              );
            })}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  studioBar: { borderBottomWidth: 1, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 10, gap: 10 },
  studioTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  studioBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  studioBadgeText: { fontSize: 10, fontWeight: "800" },
  handleText: { fontSize: 13, fontWeight: "800", flex: 1 },
  exitBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1 },
  subTab: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  body: { padding: 14, gap: 12, paddingBottom: 34 },
  notice: { borderRadius: 12, borderWidth: 1, padding: 10 },
  kpiRow: { flexDirection: "row", gap: 10 },
  kpiCard: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 14, gap: 2 },
  kpiVal: { fontSize: 22, fontWeight: "900" },
  kpiLabel: { fontSize: 11, fontWeight: "700" },
  sectionTitle: { fontSize: 15, fontWeight: "800" },
  card: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 10 },
  cardTitle: { fontSize: 15, fontWeight: "800" },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, height: 42, fontSize: 13 },
  stopPick: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  submitBtn: { paddingVertical: 12, borderRadius: 12, alignItems: "center" },
  barTrack: { height: 8, borderRadius: 4, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 4 },
});

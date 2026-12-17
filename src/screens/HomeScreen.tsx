import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  Image,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";
import {
  Search,
  MapPin,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Navigation,
  Award,
  ChefHat,
  Route as RouteIcon,
} from "lucide-react-native";
import { useAppTheme } from "../context/ThemeContext";
import { useStore } from "../context/StoreContext";
import { FOOD_CATEGORIES, HERO_FOOD_COLLAGE } from "../utils/categories";
import { usePagination, PaginationControls } from "../components/PaginationControls";

interface HomeScreenProps {
  onNavigateDiscover: (query?: string, category?: string | null) => void;
  onOpenStall: (stallId: string) => void;
  onOpenTrails: () => void;
  onOpenAuth: () => void;
}

export function HomeScreen({
  onNavigateDiscover,
  onOpenStall,
  onOpenTrails,
  onOpenAuth,
}: HomeScreenProps) {
  const { theme } = useAppTheme();
  const { stalls, trails, userLocation, currentUser } = useStore();
  const [heroSearch, setHeroSearch] = useState("");

  const activeStalls = useMemo(() => stalls.filter((s) => !s.isSuspended), [stalls]);
  const openCount = useMemo(() => activeStalls.filter((s) => s.isOpen).length, [activeStalls]);

  // Featured Food About items: ONLY Food Name, Item Photo, Stall Name, Area (NO description)
  const featuredFoodItems = useMemo(() => {
    const list: {
      id: string;
      foodName: string;
      image: string;
      stallId: string;
      stallName: string;
      area: string;
    }[] = [];
    for (const stall of activeStalls) {
      const area = stall.address.split(",")[0]?.trim() || stall.address;
      for (const dish of stall.menu.slice(0, 2)) {
        list.push({
          id: `${stall.id}-${dish.id}`,
          foodName: dish.name,
          image: dish.image,
          stallId: stall.id,
          stallName: stall.name,
          area,
        });
      }
    }
    return list;
  }, [activeStalls]);

  const {
    page: foodPage,
    setPage: setFoodPage,
    totalPages: foodTotalPages,
    totalItems: foodTotalItems,
    pageSize: foodPageSize,
    paginatedItems: visibleFoods,
  } = usePagination(featuredFoodItems, 6);

  const visibleTrails = useMemo(
    () => trails.filter((t) => t.status === "published").slice(0, 3),
    [trails]
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
    >
      {/* Hero Section */}
      <View style={[styles.heroCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        {/* Hero Image Grid */}
        <View style={styles.collageGrid}>
          {HERO_FOOD_COLLAGE.map((tile) => (
            <Pressable
              key={tile.title}
              onPress={() => onNavigateDiscover(tile.title.split(" ")[0])}
              style={styles.collageTile}
            >
              <Image source={{ uri: tile.image }} style={styles.collageImg} resizeMode="cover" />
              <View style={styles.collageOverlay}>
                <Text style={styles.collageTitle} numberOfLines={1}>
                  {tile.title}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>

        <View style={styles.heroContent}>
          <View style={[styles.livePill, { backgroundColor: theme.secondary, borderColor: theme.border }]}>
            <View style={[styles.liveDot, { backgroundColor: theme.primary }]} />
            <Text style={[styles.liveText, { color: theme.primary }]}>
              {openCount} Open Right Now • Near {userLocation.name.split(",")[0]}
            </Text>
          </View>

          <Text style={[styles.heroHeading, { color: theme.foreground }]}>
            Real Street Food.{" "}
            <Text style={{ color: theme.primary }}>Zero Middlemen.</Text>
          </Text>
          <Text style={[styles.heroSub, { color: theme.mutedForeground }]}>
            Discover verified local carts, check honest dish ratings & hygiene badges, and book fresh pickup tokens directly from vendors.
          </Text>

          <View
            style={[
              styles.searchRow,
              { backgroundColor: theme.background, borderColor: theme.border },
            ]}
          >
            <Search size={17} color={theme.mutedForeground} />
            <TextInput
              value={heroSearch}
              onChangeText={setHeroSearch}
              onSubmitEditing={() => onNavigateDiscover(heroSearch)}
              placeholder="Search Surti Locho, Vada Pav, Pani Puri..."
              placeholderTextColor={theme.mutedForeground}
              style={[styles.searchInput, { color: theme.foreground }]}
            />
            <Pressable
              onPress={() => onNavigateDiscover(heroSearch)}
              style={[styles.searchGoBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={[styles.searchGoText, { color: theme.primaryForeground }]}>Find</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => onNavigateDiscover()}
            style={[styles.exploreBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={[styles.exploreBtnText, { color: theme.primaryForeground }]}>
              Explore Nearby Street Food
            </Text>
            <ArrowRight size={16} color={theme.primaryForeground} />
          </Pressable>
        </View>
      </View>

      {/* Food Categories Carousel */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.foreground }]}>
          Explore Street Food Categories
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catList}>
          {FOOD_CATEGORIES.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() => onNavigateDiscover(cat.searchTerm, cat.label)}
              style={[
                styles.catCard,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <Image source={{ uri: cat.image }} style={styles.catImg} resizeMode="cover" />
              <Text style={[styles.catLabel, { color: theme.foreground }]} numberOfLines={1}>
                {cat.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Food About / Featured Food Grid: ONLY Food Name, Item Photo, Stall Name, Area */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.foreground }]}>
            Iconic Street Dishes Nearby
          </Text>
          <Pressable onPress={() => onNavigateDiscover()}>
            <Text style={[styles.viewAllText, { color: theme.primary }]}>All Stalls →</Text>
          </Pressable>
        </View>

        <View style={styles.foodGrid}>
          {visibleFoods.map((food) => (
            <Pressable
              key={food.id}
              onPress={() => onOpenStall(food.stallId)}
              style={[
                styles.foodCard,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <Image source={{ uri: food.image }} style={styles.foodImg} resizeMode="cover" />
              <View style={styles.foodBody}>
                <Text style={[styles.foodName, { color: theme.foreground }]} numberOfLines={1}>
                  {food.foodName}
                </Text>
                <Text style={[styles.foodStall, { color: theme.primary }]} numberOfLines={1}>
                  {food.stallName}
                </Text>
                <View style={styles.areaRow}>
                  <MapPin size={11} color={theme.mutedForeground} />
                  <Text style={[styles.foodArea, { color: theme.mutedForeground }]} numberOfLines={1}>
                    {food.area}
                  </Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>

        <PaginationControls
          page={foodPage}
          totalPages={foodTotalPages}
          totalItems={foodTotalItems}
          pageSize={foodPageSize}
          onPageChange={setFoodPage}
          label="dishes"
        />
      </View>

      {/* Why Discovery Beats Delivery */}
      <View style={[styles.infoSection, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.sectionTitle, { color: theme.foreground }]}>
          Why Discovery Beats Delivery
        </Text>
        <View style={styles.pillarsRow}>
          <View style={[styles.pillarCard, { backgroundColor: theme.secondary, borderColor: theme.border }]}>
            <ShieldCheck size={20} color={theme.primary} />
            <Text style={[styles.pillarTitle, { color: theme.foreground }]}>Verified Hygiene</Text>
            <Text style={[styles.pillarDesc, { color: theme.mutedForeground }]}>
              Real FSSAI tags, RO water checks, and honest consumer ratings before you go.
            </Text>
          </View>
          <View style={[styles.pillarCard, { backgroundColor: theme.secondary, borderColor: theme.border }]}>
            <Navigation size={20} color={theme.primary} />
            <Text style={[styles.pillarTitle, { color: theme.foreground }]}>Live Stall GPS</Text>
            <Text style={[styles.pillarDesc, { color: theme.mutedForeground }]}>
              Check real-time open status and queue times with direct walk/drive directions.
            </Text>
          </View>
        </View>
      </View>

      {/* Verified Blogger Food Trails */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <RouteIcon size={17} color={theme.primary} />
            <Text style={[styles.sectionTitle, { color: theme.foreground }]}>
              Verified Blogger Food Trails
            </Text>
          </View>
          <Pressable onPress={onOpenTrails}>
            <Text style={[styles.viewAllText, { color: theme.primary }]}>Explore Trails →</Text>
          </Pressable>
        </View>

        {visibleTrails.map((trail) => (
          <Pressable
            key={trail.id}
            onPress={onOpenTrails}
            style={[styles.trailCard, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View style={[styles.cityPill, { backgroundColor: theme.secondary }]}>
                <Text style={[styles.cityPillText, { color: theme.primary }]}>{trail.city}</Text>
              </View>
              <Text style={[styles.trailMeta, { color: theme.mutedForeground }]}>
                {trail.stallIds.length} Stops • {trail.walkMinutes} min • ₹{trail.estimatedBudgetInr}
              </Text>
            </View>
            <Text style={[styles.trailTitle, { color: theme.foreground }]}>{trail.title}</Text>
            <Text style={[styles.trailAuthor, { color: theme.primary }]}>
              Curated by {trail.authorName} ({trail.authorHandle})
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Vendor / Blogger CTA Banner */}
      <View style={[styles.vendorBanner, { backgroundColor: theme.primary }]}>
        <View style={styles.vendorHeader}>
          <ChefHat size={24} color={theme.white} />
          <Award size={20} color={theme.white} />
        </View>
        <Text style={styles.vendorTitle}>Own a Street Food Cart, Stall, or Dhaba?</Text>
        <Text style={styles.vendorDesc}>
          Pin your live stall GPS, showcase menu cards with pure prices, accept queue-free pickup tokens, and keep 100% of your earnings.
        </Text>
        {!currentUser ? (
          <Pressable
            onPress={onOpenAuth}
            style={[styles.vendorBtn, { backgroundColor: theme.white }]}
          >
            <Sparkles size={15} color={theme.primary} />
            <Text style={[styles.vendorBtnText, { color: theme.primary }]}>
              Sign In / Join as Stall Owner
            </Text>
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 14, gap: 18, paddingBottom: 30 },
  heroCard: { borderRadius: 24, borderWidth: 1, overflow: "hidden" },
  collageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    padding: 6,
  },
  collageTile: {
    width: "49%",
    height: 112,
    borderRadius: 14,
    overflow: "hidden",
    position: "relative",
  },
  collageImg: { width: "100%", height: "100%" },
  collageOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 8,
    paddingVertical: 5,
    backgroundColor: "rgba(19, 34, 25, 0.65)",
  },
  collageTitle: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
  heroContent: { padding: 14, gap: 10 },
  livePill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4 },
  liveText: { fontSize: 11, fontWeight: "800" },
  heroHeading: { fontSize: 24, fontWeight: "900", lineHeight: 29 },
  heroSub: { fontSize: 13, lineHeight: 19 },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 14,
    paddingLeft: 12,
    paddingRight: 5,
    height: 46,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13 },
  searchGoBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  searchGoText: { fontSize: 12, fontWeight: "800" },
  exploreBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
  },
  exploreBtnText: { fontSize: 14, fontWeight: "800" },
  section: { gap: 10 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { fontSize: 17, fontWeight: "800" },
  viewAllText: { fontSize: 12, fontWeight: "800" },
  catList: { gap: 10, paddingVertical: 2 },
  catCard: {
    width: 112,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  catImg: { width: "100%", height: 78 },
  catLabel: { fontSize: 12, fontWeight: "700", padding: 8, textAlign: "center" },
  foodGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
  },
  foodCard: {
    width: "48.3%",
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
  },
  foodImg: { width: "100%", height: 112 },
  foodBody: { padding: 10, gap: 3 },
  foodName: { fontSize: 14, fontWeight: "800" },
  foodStall: { fontSize: 11, fontWeight: "700" },
  areaRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  foodArea: { fontSize: 11, flex: 1 },
  infoSection: { borderRadius: 20, borderWidth: 1, padding: 14, gap: 12 },
  pillarsRow: { flexDirection: "row", gap: 10 },
  pillarCard: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 12, gap: 6 },
  pillarTitle: { fontSize: 13, fontWeight: "800" },
  pillarDesc: { fontSize: 11, lineHeight: 16 },
  trailCard: { borderRadius: 18, borderWidth: 1, padding: 13, gap: 6 },
  cityPill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  cityPillText: { fontSize: 10, fontWeight: "800" },
  trailMeta: { fontSize: 11, fontWeight: "600" },
  trailTitle: { fontSize: 15, fontWeight: "800" },
  trailAuthor: { fontSize: 11, fontWeight: "700" },
  vendorBanner: { borderRadius: 22, padding: 18, gap: 8 },
  vendorHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  vendorTitle: { color: "#FFFFFF", fontSize: 18, fontWeight: "900" },
  vendorDesc: { color: "rgba(255,255,255,0.92)", fontSize: 13, lineHeight: 19 },
  vendorBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 4,
  },
  vendorBtnText: { fontSize: 12, fontWeight: "800" },
});

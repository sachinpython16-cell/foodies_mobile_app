import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  Switch,
  TextInput,
  Pressable,
  ScrollView,
  Image,
  StyleSheet,
} from "react-native";
import {
  Store,
  Plus,
  ExternalLink,
  CheckCircle2,
  MapPin,
  Trash2,
  Edit3,
  BarChart3,
} from "lucide-react-native";
import { MenuItem, OrderStatus, QueueStatus } from "../types";
import { useAppTheme } from "../context/ThemeContext";
import { useStore } from "../context/StoreContext";
import { DishFormModal } from "../components/DishFormModal";
import { RatingSummaryCard } from "../components/RatingSummaryCard";
import { ReviewList } from "../components/ReviewList";
import { usePagination, PaginationControls } from "../components/PaginationControls";

type ProducerTab = "overview" | "menu" | "orders" | "reviews" | "gps" | "profile";

interface ProducerScreenProps {
  onOpenStorefront: (stallId: string) => void;
  onExitStudio: () => void;
}

export function ProducerScreen({ onOpenStorefront, onExitStudio }: ProducerScreenProps) {
  const { theme } = useAppTheme();
  const {
    stalls,
    orders,
    analytics,
    currentUser,
    toggleStallOpen,
    updateQueueStatus,
    updateStallProfile,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleItemSoldOut,
    updateOrderStatus,
    submitFssaiRequest,
  } = useStore();

  const [tab, setTab] = useState<ProducerTab>("overview");
  const [selectedStallId, setSelectedStallId] = useState<string>(
    currentUser?.stallId || stalls[0]?.id || "stall-01"
  );
  const [dishModalOpen, setDishModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [menuQuery, setMenuQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const stall = useMemo(
    () => stalls.find((s) => s.id === selectedStallId) || stalls[0],
    [stalls, selectedStallId]
  );

  // Form states for GPS & Profile
  const [addressInput, setAddressInput] = useState(stall?.address || "");
  const [latInput, setLatInput] = useState(String(stall?.lat ?? "23.0245"));
  const [lngInput, setLngInput] = useState(String(stall?.lng ?? "72.5898"));
  const [taglineInput, setTaglineInput] = useState(stall?.tagline || "");
  const [phoneInput, setPhoneInput] = useState(stall?.phone || "");
  const [fssaiInput, setFssaiInput] = useState(stall?.fssai || "");

  const stallOrders = useMemo(
    () => orders.filter((o) => o.stallId === stall?.id),
    [orders, stall?.id]
  );

  const filteredMenu = useMemo(() => {
    if (!stall) return [];
    const q = menuQuery.trim().toLowerCase();
    return q
      ? stall.menu.filter(
          (m) =>
            m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)
        )
      : stall.menu;
  }, [stall, menuQuery]);

  const {
    page: menuPage,
    setPage: setMenuPage,
    totalPages: menuTotalPages,
    totalItems: menuTotalItems,
    pageSize: menuPageSize,
    paginatedItems: visibleMenu,
  } = usePagination(filteredMenu, 5);

  const {
    page: orderPage,
    setPage: setOrderPage,
    totalPages: orderTotalPages,
    totalItems: orderTotalItems,
    pageSize: orderPageSize,
    paginatedItems: visibleOrders,
  } = usePagination(stallOrders, 5);

  if (!stall) return null;

  const stallStats = analytics.find((a) => a.stallId === stall.id) || {
    menuViews: 150,
    directionsRequested: 42,
    bookmarkCount: 19,
  };

  const pendingCount = stallOrders.filter((o) => o.status === "pending").length;
  const visibleReviewsCount = (stall.reviews || []).filter((r) => !r.isHidden).length;

  const tabs: { id: ProducerTab; label: string; count?: number }[] = [
    { id: "overview", label: "Overview" },
    { id: "menu", label: "Menu", count: stall.menu.length },
    { id: "orders", label: "Orders", count: pendingCount || undefined },
    { id: "reviews", label: "Reviews", count: visibleReviewsCount },
    { id: "gps", label: "GPS" },
    { id: "profile", label: "Profile" },
  ];

  const handleSaveDish = (payload: Omit<MenuItem, "id">) => {
    if (editingItem) {
      updateMenuItem(stall.id, editingItem.id, payload);
      setNotice(`Updated "${payload.name}"`);
    } else {
      addMenuItem(stall.id, payload);
      setNotice(`Added "${payload.name}" to menu`);
    }
    setEditingItem(null);
  };

  const nextStatusMap: Record<OrderStatus, OrderStatus | null> = {
    pending: "confirmed",
    confirmed: "ready",
    ready: "collected",
    collected: null,
    cancelled: null,
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      {/* Dedicated Vendor Studio Header */}
      <View style={[styles.studioBar, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <View style={styles.studioTopRow}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
            <View style={[styles.studioBadge, { backgroundColor: theme.secondary }]}>
              <Store size={13} color={theme.primary} />
              <Text style={[styles.studioBadgeText, { color: theme.primary }]}>VENDOR STUDIO</Text>
            </View>
            <Text style={[styles.stallTitle, { color: theme.foreground }]} numberOfLines={1}>
              {stall.name}
            </Text>
          </View>

          <View style={{ flexDirection: "row", gap: 6 }}>
            <Pressable
              onPress={() => onOpenStorefront(stall.id)}
              style={[styles.topActionBtn, { borderColor: theme.border, backgroundColor: theme.background }]}
            >
              <ExternalLink size={13} color={theme.foreground} />
              <Text style={{ fontSize: 11, fontWeight: "700", color: theme.foreground }}>Storefront</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setEditingItem(null);
                setDishModalOpen(true);
              }}
              style={[styles.topActionBtn, { borderColor: theme.primary, backgroundColor: theme.primary }]}
            >
              <Plus size={13} color={theme.primaryForeground} />
              <Text style={{ fontSize: 11, fontWeight: "800", color: theme.primaryForeground }}>Dish</Text>
            </Pressable>
          </View>
        </View>

        {/* Sub-Nav Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
          {tabs.map((t) => {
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
                  {typeof t.count === "number" ? ` (${t.count})` : ""}
                </Text>
              </Pressable>
            );
          })}
          {currentUser?.role === "admin" ? (
            <Pressable
              onPress={() => {
                const idx = stalls.findIndex((s) => s.id === stall.id);
                const next = stalls[(idx + 1) % stalls.length];
                if (next) setSelectedStallId(next.id);
              }}
              style={[styles.subTab, { backgroundColor: theme.background, borderColor: theme.border }]}
            >
              <Text style={{ fontSize: 11, fontWeight: "700", color: theme.primary }}>Switch Stall ↻</Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={onExitStudio}
            style={[styles.subTab, { backgroundColor: theme.background, borderColor: theme.border }]}
          >
            <Text style={{ fontSize: 11, fontWeight: "700", color: theme.mutedForeground }}>
              Public View
            </Text>
          </Pressable>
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
            {/* Live Stall Controls */}
            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={styles.switchRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: theme.foreground }]}>
                    Live Counter Status: {stall.isOpen ? "OPEN" : "CLOSED"}
                  </Text>
                  <Text style={[styles.cardSub, { color: theme.mutedForeground }]}>
                    Toggle immediately updates nearby street food search results.
                  </Text>
                </View>
                <Switch
                  value={stall.isOpen}
                  onValueChange={() => {
                    toggleStallOpen(stall.id);
                  }}
                  trackColor={{ true: theme.primary }}
                />
              </View>

              <Text style={[styles.label, { color: theme.mutedForeground }]}>Current Queue Wait Time</Text>
              <View style={styles.queueRow}>
                {(["no-wait", "moderate", "busy"] as QueueStatus[]).map((q) => {
                  const active = (stall.queueStatus || "no-wait") === q;
                  return (
                    <Pressable
                      key={q}
                      onPress={() => updateQueueStatus(stall.id, q)}
                      style={[
                        styles.queueBtn,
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
                        {q === "no-wait" ? "No Wait" : q === "moderate" ? "~10m Wait" : "Busy"}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* KPI Grid */}
            <View style={styles.kpiGrid}>
              {[
                { label: "Menu Views", val: stallStats.menuViews },
                { label: "Directions", val: stallStats.directionsRequested },
                { label: "Bookmarks", val: stallStats.bookmarkCount },
                { label: "Total Orders", val: stallOrders.length },
              ].map((k) => (
                <View
                  key={k.label}
                  style={[styles.kpiCard, { backgroundColor: theme.card, borderColor: theme.border }]}
                >
                  <Text style={[styles.kpiVal, { color: theme.primary }]}>{k.val}</Text>
                  <Text style={[styles.kpiLabel, { color: theme.mutedForeground }]}>{k.label}</Text>
                </View>
              ))}
            </View>

            {/* Mini Bar Chart of Menu Popularity */}
            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <BarChart3 size={16} color={theme.primary} />
                <Text style={[styles.cardTitle, { color: theme.foreground }]}>
                  Dish Demand & Views Breakdown
                </Text>
              </View>
              {stall.menu.slice(0, 4).map((dish, idx) => {
                const score = Math.max(25, 92 - idx * 17);
                return (
                  <View key={dish.id} style={{ gap: 4 }}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                      <Text style={{ fontSize: 12, fontWeight: "700", color: theme.foreground }}>
                        {dish.name}
                      </Text>
                      <Text style={{ fontSize: 11, color: theme.mutedForeground }}>
                        {score}% engagement
                      </Text>
                    </View>
                    <View style={[styles.barTrack, { backgroundColor: theme.muted }]}>
                      <View style={[styles.barFill, { width: `${score}%`, backgroundColor: theme.primary }]} />
                    </View>
                  </View>
                );
              })}
            </View>
          </>
        ) : null}

        {tab === "menu" ? (
          <>
            <TextInput
              value={menuQuery}
              onChangeText={setMenuQuery}
              placeholder="Search your menu items..."
              placeholderTextColor={theme.mutedForeground}
              style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.foreground }]}
            />
            {visibleMenu.map((item) => (
              <View
                key={item.id}
                style={[styles.menuRowCard, { backgroundColor: theme.card, borderColor: theme.border }]}
              >
                <Image source={{ uri: item.image }} style={styles.menuThumb} resizeMode="cover" />
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={[styles.itemName, { color: theme.foreground }]}>{item.name}</Text>
                  <Text style={[styles.itemMeta, { color: theme.mutedForeground }]}>
                    ₹{item.price} • {item.category} • {item.isVeg ? "Veg" : "Non-Veg"}
                  </Text>
                  <View style={styles.menuActions}>
                    <Pressable
                      onPress={() => toggleItemSoldOut(stall.id, item.id)}
                      style={[
                        styles.miniBtn,
                        {
                          backgroundColor: item.isSoldOut ? theme.destructiveBg : theme.secondary,
                          borderColor: item.isSoldOut ? theme.destructive : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: "700",
                          color: item.isSoldOut ? theme.destructive : theme.primary,
                        }}
                      >
                        {item.isSoldOut ? "Sold Out" : "In Stock"}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        setEditingItem(item);
                        setDishModalOpen(true);
                      }}
                      style={[styles.miniBtn, { backgroundColor: theme.background, borderColor: theme.border }]}
                    >
                      <Edit3 size={12} color={theme.foreground} />
                      <Text style={{ fontSize: 11, fontWeight: "700", color: theme.foreground }}>Edit</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => deleteMenuItem(stall.id, item.id)}
                      style={[styles.miniBtn, { backgroundColor: theme.destructiveBg, borderColor: theme.destructive }]}
                    >
                      <Trash2 size={12} color={theme.destructive} />
                    </Pressable>
                  </View>
                </View>
              </View>
            ))}
            <PaginationControls
              page={menuPage}
              totalPages={menuTotalPages}
              totalItems={menuTotalItems}
              pageSize={menuPageSize}
              onPageChange={setMenuPage}
              label="dishes"
            />
          </>
        ) : null}

        {tab === "orders" ? (
          <>
            {visibleOrders.length === 0 ? (
              <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={{ color: theme.mutedForeground, textAlign: "center" }}>
                  No pre-orders yet for this stall.
                </Text>
              </View>
            ) : (
              visibleOrders.map((ord) => {
                const nextStatus = nextStatusMap[ord.status];
                return (
                  <View
                    key={ord.id}
                    style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
                  >
                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                      <Text style={[styles.cardTitle, { color: theme.foreground }]}>
                        {ord.id} • {ord.customerName}
                      </Text>
                      <Text style={{ fontSize: 11, fontWeight: "800", color: theme.primary }}>
                        {ord.status.toUpperCase()}
                      </Text>
                    </View>
                    <Text style={{ fontSize: 12, color: theme.mutedForeground }}>
                      {ord.pickupDate} at {ord.pickupTime} • {ord.customerPhone} • ₹{ord.totalAmount}
                    </Text>
                    <Text style={{ fontSize: 12, color: theme.foreground }}>
                      {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                    </Text>

                    <View style={{ flexDirection: "row", gap: 8, marginTop: 4 }}>
                      {nextStatus ? (
                        <Pressable
                          onPress={() => updateOrderStatus(ord.id, nextStatus)}
                          style={[styles.actionBtn, { backgroundColor: theme.primary, flex: 1 }]}
                        >
                          <CheckCircle2 size={14} color={theme.primaryForeground} />
                          <Text style={{ color: theme.primaryForeground, fontSize: 12, fontWeight: "800" }}>
                            Mark as {nextStatus.toUpperCase()}
                          </Text>
                        </Pressable>
                      ) : null}
                      {ord.status === "pending" ? (
                        <Pressable
                          onPress={() => updateOrderStatus(ord.id, "cancelled")}
                          style={[styles.actionBtn, { backgroundColor: theme.destructiveBg }]}
                        >
                          <Text style={{ color: theme.destructive, fontSize: 12, fontWeight: "800" }}>
                            Reject
                          </Text>
                        </Pressable>
                      ) : null}
                    </View>
                  </View>
                );
              })
            )}
            <PaginationControls
              page={orderPage}
              totalPages={orderTotalPages}
              totalItems={orderTotalItems}
              pageSize={orderPageSize}
              onPageChange={setOrderPage}
              label="orders"
            />
          </>
        ) : null}

        {tab === "reviews" ? (
          <>
            <RatingSummaryCard reviews={stall.reviews || []} fallbackRating={stall.rating} />
            <ReviewList stallId={stall.id} reviews={stall.reviews || []} pageSize={5} />
          </>
        ) : null}

        {tab === "gps" ? (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <MapPin size={16} color={theme.primary} />
              <Text style={[styles.cardTitle, { color: theme.foreground }]}>Stall Location Pin</Text>
            </View>
            <TextInput
              value={addressInput}
              onChangeText={setAddressInput}
              placeholder="Street address"
              placeholderTextColor={theme.mutedForeground}
              style={[styles.input, { borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
            />
            <View style={{ flexDirection: "row", gap: 8 }}>
              <TextInput
                value={latInput}
                onChangeText={setLatInput}
                placeholder="Latitude"
                keyboardType="numeric"
                placeholderTextColor={theme.mutedForeground}
                style={[styles.input, { flex: 1, borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
              />
              <TextInput
                value={lngInput}
                onChangeText={setLngInput}
                placeholder="Longitude"
                keyboardType="numeric"
                placeholderTextColor={theme.mutedForeground}
                style={[styles.input, { flex: 1, borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
              />
            </View>
            <Pressable
              onPress={() => {
                updateStallProfile(stall.id, {
                  address: addressInput,
                  lat: parseFloat(latInput) || stall.lat,
                  lng: parseFloat(lngInput) || stall.lng,
                });
                setNotice("Stall GPS coordinates saved.");
              }}
              style={[styles.actionBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={{ color: theme.primaryForeground, fontWeight: "800", fontSize: 13 }}>
                Save Live Location
              </Text>
            </Pressable>
          </View>
        ) : null}

        {tab === "profile" ? (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.cardTitle, { color: theme.foreground }]}>Stall Profile & FSSAI</Text>
            <TextInput
              value={taglineInput}
              onChangeText={setTaglineInput}
              placeholder="Tagline"
              placeholderTextColor={theme.mutedForeground}
              style={[styles.input, { borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
            />
            <TextInput
              value={phoneInput}
              onChangeText={setPhoneInput}
              placeholder="Contact Phone"
              keyboardType="phone-pad"
              placeholderTextColor={theme.mutedForeground}
              style={[styles.input, { borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
            />
            <Pressable
              onPress={() => {
                updateStallProfile(stall.id, { tagline: taglineInput, phone: phoneInput });
                setNotice("Profile updated.");
              }}
              style={[styles.actionBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={{ color: theme.primaryForeground, fontWeight: "800", fontSize: 13 }}>
                Update Profile
              </Text>
            </Pressable>

            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <Text style={[styles.label, { color: theme.mutedForeground }]}>
              Submit / Renew FSSAI License Verification
            </Text>
            <TextInput
              value={fssaiInput}
              onChangeText={setFssaiInput}
              placeholder="14-digit FSSAI Number"
              placeholderTextColor={theme.mutedForeground}
              style={[styles.input, { borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
            />
            <Pressable
              onPress={() => {
                if (!fssaiInput.trim()) return;
                submitFssaiRequest(stall.id, fssaiInput, "Submitted via mobile Vendor Studio");
                setNotice("FSSAI verification submitted for Admin review.");
              }}
              style={[styles.actionBtn, { backgroundColor: theme.secondary, borderWidth: 1, borderColor: theme.border }]}
            >
              <Text style={{ color: theme.primary, fontWeight: "800", fontSize: 13 }}>
                Submit for Admin Verification
              </Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>

      <DishFormModal
        visible={dishModalOpen}
        initialItem={editingItem}
        onClose={() => {
          setDishModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveDish}
      />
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
  stallTitle: { fontSize: 14, fontWeight: "800", flex: 1 },
  topActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  tabsRow: { gap: 6 },
  subTab: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  body: { padding: 14, gap: 12, paddingBottom: 34 },
  notice: { borderRadius: 12, borderWidth: 1, padding: 10 },
  card: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 10 },
  switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  cardTitle: { fontSize: 15, fontWeight: "800" },
  cardSub: { fontSize: 12, marginTop: 2 },
  label: { fontSize: 12, fontWeight: "700" },
  queueRow: { flexDirection: "row", gap: 8 },
  queueBtn: { flex: 1, paddingVertical: 9, borderRadius: 10, borderWidth: 1, alignItems: "center" },
  kpiGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 10 },
  kpiCard: { width: "48.3%", borderRadius: 16, borderWidth: 1, padding: 14, gap: 2 },
  kpiVal: { fontSize: 22, fontWeight: "900" },
  kpiLabel: { fontSize: 11, fontWeight: "700" },
  barTrack: { height: 8, borderRadius: 4, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 4 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, height: 42, fontSize: 13 },
  menuRowCard: {
    flexDirection: "row",
    borderRadius: 16,
    borderWidth: 1,
    padding: 10,
    gap: 10,
    alignItems: "center",
  },
  menuThumb: { width: 68, height: 68, borderRadius: 12 },
  itemName: { fontSize: 14, fontWeight: "800" },
  itemMeta: { fontSize: 11 },
  menuActions: { flexDirection: "row", gap: 6, marginTop: 4 },
  miniBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  divider: { height: 1, marginVertical: 4 },
});

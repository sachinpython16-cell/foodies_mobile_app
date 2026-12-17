import React, { useMemo, useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { CalendarCheck2, Star, XCircle } from "lucide-react-native";
import { Stall } from "../types";
import { useAppTheme } from "../context/ThemeContext";
import { useStore } from "../context/StoreContext";
import { usePagination, PaginationControls } from "../components/PaginationControls";

interface BookingsScreenProps {
  onOpenStall: (stallId: string) => void;
  onRateStall: (stall: Stall, dishId?: string) => void;
  onExplore: () => void;
}

export function BookingsScreen({
  onOpenStall,
  onRateStall,
  onExplore,
}: BookingsScreenProps) {
  const { theme } = useAppTheme();
  const { orders, stalls, currentUser, cancelOwnOrder } = useStore();
  const [filter, setFilter] = useState<"all" | "active" | "collected" | "cancelled">("all");

  const filteredOrders = useMemo(() => {
    const mine =
      currentUser && currentUser.role !== "admin"
        ? orders.filter((o) => !o.userId || o.userId === currentUser.id)
        : orders;

    return mine.filter((o) => {
      if (filter === "active") return o.status === "pending" || o.status === "confirmed" || o.status === "ready";
      if (filter === "collected") return o.status === "collected";
      if (filter === "cancelled") return o.status === "cancelled";
      return true;
    });
  }, [orders, currentUser, filter]);

  const { page, setPage, totalPages, totalItems, pageSize, paginatedItems } = usePagination(
    filteredOrders,
    5
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
    >
      <View style={[styles.headerCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.titleRow}>
          <View style={[styles.iconBox, { backgroundColor: theme.secondary }]}>
            <CalendarCheck2 size={18} color={theme.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.foreground }]}>Pre-Order Pickup Tokens</Text>
            <Text style={[styles.subtitle, { color: theme.mutedForeground }]}>
              Track active pickup slots, cancel pending tokens, or rate food after tasting.
            </Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {(["all", "active", "collected", "cancelled"] as const).map((tab) => {
            const active = filter === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => setFilter(tab)}
                style={[
                  styles.tabChip,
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
                    textTransform: "capitalize",
                  }}
                >
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {paginatedItems.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <CalendarCheck2 size={34} color={theme.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: theme.foreground }]}>No Bookings in This View</Text>
          <Pressable
            onPress={onExplore}
            style={[styles.ctaBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={[styles.ctaText, { color: theme.primaryForeground }]}>Book Fresh Street Food</Text>
          </Pressable>
        </View>
      ) : (
        paginatedItems.map((order) => {
          const stall = stalls.find((s) => s.id === order.stallId);
          const firstItemId = order.items[0]?.menuItemId;
          const statusColor =
            order.status === "cancelled"
              ? theme.destructive
              : order.status === "pending"
              ? theme.warning
              : theme.primary;
          const statusBg =
            order.status === "cancelled"
              ? theme.destructiveBg
              : order.status === "pending"
              ? theme.amberBg
              : theme.secondary;

          return (
            <View
              key={order.id}
              style={[styles.orderCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <View style={styles.orderHeader}>
                <Pressable onPress={() => onOpenStall(order.stallId)} style={{ flex: 1 }}>
                  <Text style={[styles.stallName, { color: theme.foreground }]}>{order.stallName}</Text>
                  <Text style={[styles.orderMeta, { color: theme.mutedForeground }]}>
                    Token {order.id} • {order.pickupDate} at {order.pickupTime}
                  </Text>
                </Pressable>
                <View style={[styles.statusBadge, { backgroundColor: statusBg }]}>
                  <Text style={[styles.statusText, { color: statusColor }]}>
                    {order.status.toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={[styles.itemsBox, { backgroundColor: theme.background, borderColor: theme.border }]}>
                {order.items.map((it) => (
                  <View key={it.menuItemId} style={styles.itemRow}>
                    <Text style={[styles.itemName, { color: theme.foreground }]}>
                      {it.quantity}× {it.name}
                    </Text>
                    <Text style={[styles.itemAmt, { color: theme.foreground }]}>
                      ₹{it.price * it.quantity}
                    </Text>
                  </View>
                ))}
                <View style={[styles.totalRow, { borderTopColor: theme.border }]}>
                  <Text style={[styles.totalLabel, { color: theme.mutedForeground }]}>Total Payable at Counter</Text>
                  <Text style={[styles.totalVal, { color: theme.primary }]}>₹{order.totalAmount}</Text>
                </View>
              </View>

              <View style={styles.actionsRow}>
                {stall ? (
                  <Pressable
                    onPress={() => onRateStall(stall, firstItemId)}
                    style={[styles.rateBtn, { backgroundColor: theme.secondary, borderColor: theme.border }]}
                  >
                    <Star size={14} color={theme.primary} fill={theme.primary} />
                    <Text style={[styles.rateText, { color: theme.primary }]}>Rate Food & Feedback</Text>
                  </Pressable>
                ) : null}

                {order.status === "pending" ? (
                  <Pressable
                    onPress={() => cancelOwnOrder(order.id)}
                    style={[styles.cancelBtn, { borderColor: theme.destructive, backgroundColor: theme.destructiveBg }]}
                  >
                    <XCircle size={14} color={theme.destructive} />
                    <Text style={[styles.cancelText, { color: theme.destructive }]}>Cancel</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          );
        })
      )}

      <PaginationControls
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setPage}
        label="orders"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 14, gap: 12, paddingBottom: 30 },
  headerCard: { borderRadius: 20, borderWidth: 1, padding: 14, gap: 12 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconBox: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 18, fontWeight: "800" },
  subtitle: { fontSize: 12 },
  tabChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  emptyCard: { borderRadius: 20, borderWidth: 1, padding: 28, alignItems: "center", gap: 10 },
  emptyTitle: { fontSize: 15, fontWeight: "800" },
  ctaBtn: { paddingHorizontal: 16, paddingVertical: 11, borderRadius: 12 },
  ctaText: { fontSize: 13, fontWeight: "800" },
  orderCard: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 10 },
  orderHeader: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 8 },
  stallName: { fontSize: 15, fontWeight: "800" },
  orderMeta: { fontSize: 11, marginTop: 2 },
  statusBadge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  statusText: { fontSize: 10, fontWeight: "800" },
  itemsBox: { borderRadius: 12, borderWidth: 1, padding: 10, gap: 6 },
  itemRow: { flexDirection: "row", justifyContent: "space-between" },
  itemName: { fontSize: 12, fontWeight: "600" },
  itemAmt: { fontSize: 12, fontWeight: "700" },
  totalRow: { borderTopWidth: 1, paddingTop: 6, marginTop: 2, flexDirection: "row", justifyContent: "space-between" },
  totalLabel: { fontSize: 11, fontWeight: "600" },
  totalVal: { fontSize: 14, fontWeight: "900" },
  actionsRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  rateBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  rateText: { fontSize: 12, fontWeight: "800" },
  cancelBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  cancelText: { fontSize: 12, fontWeight: "800" },
});

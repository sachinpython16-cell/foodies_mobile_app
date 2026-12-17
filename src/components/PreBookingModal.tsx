import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  Image,
  Pressable,
  TextInput,
  ScrollView,
  StyleSheet,
} from "react-native";
import { X, CalendarCheck2, Minus, Plus, CheckCircle2 } from "lucide-react-native";
import { Stall, MenuItem } from "../types";
import { useAppTheme } from "../context/ThemeContext";
import { useStore } from "../context/StoreContext";
import { PROMO_IMAGE } from "../utils/categories";

const TIME_SLOTS = ["09:30 AM", "12:30 PM", "05:30 PM", "07:30 PM", "09:30 PM"];

interface PreBookingModalProps {
  visible: boolean;
  stall: Stall | null;
  initialItem?: MenuItem | null;
  onClose: () => void;
  onBooked?: () => void;
}

export function PreBookingModal({
  visible,
  stall,
  initialItem,
  onClose,
  onBooked,
}: PreBookingModalProps) {
  const { theme } = useAppTheme();
  const { currentUser, placeOrder } = useStore();

  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState(currentUser?.name || "");
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || "");
  const [pickupDate, setPickupDate] = useState(new Date().toISOString().split("T")[0]);
  const [pickupTime, setPickupTime] = useState(TIME_SLOTS[2]);
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  useEffect(() => {
    if (visible && stall) {
      setConfirmedId(null);
      setErrorMsg(null);
      setCustomerName(currentUser?.name || "");
      setCustomerPhone(currentUser?.phone || "");
      if (initialItem) {
        setQuantities({ [initialItem.id]: 1 });
      } else {
        const firstAvail = stall.menu.find((m) => !m.isSoldOut);
        setQuantities(firstAvail ? { [firstAvail.id]: 1 } : {});
      }
    }
  }, [visible, stall, initialItem, currentUser]);

  if (!stall) return null;

  const updateQty = (itemId: string, delta: number) => {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[itemId] || 0) + delta);
      return { ...prev, [itemId]: next };
    });
  };

  const selectedItems = stall.menu
    .filter((m) => (quantities[m.id] || 0) > 0)
    .map((m) => ({
      menuItemId: m.id,
      name: m.name,
      price: m.price,
      quantity: quantities[m.id],
    }));

  const totalAmount = selectedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handleConfirm = () => {
    if (selectedItems.length === 0) {
      setErrorMsg("Please select at least 1 dish.");
      return;
    }
    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMsg("Enter customer name and phone number.");
      return;
    }
    const res = placeOrder({
      stallId: stall.id,
      stallName: stall.name,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      items: selectedItems,
      pickupDate,
      pickupTime,
      totalAmount,
      notes: notes.trim() || undefined,
    });
    if (res.ok && res.order) {
      setConfirmedId(res.order.id);
      onBooked?.();
    } else {
      setErrorMsg(res.message || "Could not place pre-booking.");
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.heroWrap}>
            <Image source={PROMO_IMAGE} style={styles.heroImg} resizeMode="cover" />
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.card }]}
            >
              <X size={18} color={theme.foreground} />
            </Pressable>
            <View style={[styles.badge, { backgroundColor: theme.primary }]}>
              <CalendarCheck2 size={12} color={theme.white} />
              <Text style={styles.badgeText}>Advance Pickup Token</Text>
            </View>
          </View>

          {confirmedId ? (
            <View style={styles.successBox}>
              <CheckCircle2 size={46} color={theme.primary} />
              <Text style={[styles.successTitle, { color: theme.foreground }]}>
                Token Confirmed! ({confirmedId})
              </Text>
              <Text style={[styles.successDesc, { color: theme.mutedForeground }]}>
                Show token {confirmedId} at {stall.name} on {pickupDate} at {pickupTime}. Total: ₹{totalAmount}.
              </Text>
              <Pressable
                onPress={onClose}
                style={[styles.confirmBtn, { backgroundColor: theme.primary, width: "100%" }]}
              >
                <Text style={[styles.confirmText, { color: theme.primaryForeground }]}>Done</Text>
              </Pressable>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
              <Text style={[styles.stallHeading, { color: theme.foreground }]}>{stall.name}</Text>

              {stall.menu.map((item) => {
                const qty = quantities[item.id] || 0;
                return (
                  <View
                    key={item.id}
                    style={[
                      styles.itemRow,
                      {
                        borderColor: theme.border,
                        backgroundColor: theme.background,
                        opacity: item.isSoldOut ? 0.5 : 1,
                      },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.itemName, { color: theme.foreground }]}>{item.name}</Text>
                      <Text style={[styles.itemPrice, { color: theme.mutedForeground }]}>
                        ₹{item.price} {item.isSoldOut ? "• Sold Out" : ""}
                      </Text>
                    </View>
                    {!item.isSoldOut ? (
                      <View style={styles.qtyRow}>
                        <Pressable
                          onPress={() => updateQty(item.id, -1)}
                          style={[styles.qtyBtn, { borderColor: theme.border, backgroundColor: theme.card }]}
                        >
                          <Minus size={14} color={theme.foreground} />
                        </Pressable>
                        <Text style={[styles.qtyVal, { color: theme.foreground }]}>{qty}</Text>
                        <Pressable
                          onPress={() => updateQty(item.id, 1)}
                          style={[styles.qtyBtn, { borderColor: theme.primary, backgroundColor: theme.primary }]}
                        >
                          <Plus size={14} color={theme.primaryForeground} />
                        </Pressable>
                      </View>
                    ) : null}
                  </View>
                );
              })}

              <Text style={[styles.sectionLabel, { color: theme.mutedForeground }]}>Pickup Slot</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                {TIME_SLOTS.map((slot) => {
                  const active = pickupTime === slot;
                  return (
                    <Pressable
                      key={slot}
                      onPress={() => setPickupTime(slot)}
                      style={[
                        styles.slotChip,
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
                        {slot}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <View style={{ flexDirection: "row", gap: 8 }}>
                <TextInput
                  value={customerName}
                  onChangeText={setCustomerName}
                  placeholder="Your Name"
                  placeholderTextColor={theme.mutedForeground}
                  style={[
                    styles.input,
                    { flex: 1, borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background },
                  ]}
                />
                <TextInput
                  value={customerPhone}
                  onChangeText={setCustomerPhone}
                  placeholder="Phone"
                  keyboardType="phone-pad"
                  placeholderTextColor={theme.mutedForeground}
                  style={[
                    styles.input,
                    { flex: 1, borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background },
                  ]}
                />
              </View>

              <TextInput
                value={pickupDate}
                onChangeText={setPickupDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.mutedForeground}
                style={[
                  styles.input,
                  { borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background },
                ]}
              />

              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Spice preference, Jain note, extra chutney..."
                placeholderTextColor={theme.mutedForeground}
                style={[
                  styles.input,
                  { borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background },
                ]}
              />

              {errorMsg ? (
                <Text style={{ color: theme.destructive, fontSize: 12, fontWeight: "700" }}>{errorMsg}</Text>
              ) : null}

              <Pressable
                onPress={handleConfirm}
                style={[styles.confirmBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={[styles.confirmText, { color: theme.primaryForeground }]}>
                  Confirm Pre-Booking • ₹{totalAmount}
                </Text>
              </Pressable>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "center", alignItems: "center", padding: 16 },
  card: { width: "100%", maxWidth: 440, maxHeight: "90%", borderRadius: 24, borderWidth: 1, overflow: "hidden" },
  heroWrap: { height: 112, position: "relative" },
  heroImg: { width: "100%", height: "100%" },
  closeBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    bottom: 10,
    left: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  body: { padding: 15, gap: 10 },
  stallHeading: { fontSize: 16, fontWeight: "800" },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  itemName: { fontSize: 13, fontWeight: "700" },
  itemPrice: { fontSize: 11, marginTop: 2 },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  qtyBtn: { width: 28, height: 28, borderRadius: 8, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  qtyVal: { fontSize: 13, fontWeight: "800", minWidth: 18, textAlign: "center" },
  sectionLabel: { fontSize: 11, fontWeight: "700", marginTop: 2 },
  slotChip: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, height: 42, fontSize: 13 },
  confirmBtn: { paddingVertical: 13, borderRadius: 12, alignItems: "center", marginTop: 4 },
  confirmText: { fontSize: 14, fontWeight: "800" },
  successBox: { padding: 24, alignItems: "center", gap: 12 },
  successTitle: { fontSize: 18, fontWeight: "800", textAlign: "center" },
  successDesc: { fontSize: 13, textAlign: "center", lineHeight: 19 },
});

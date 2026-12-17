import React from "react";
import { Modal, View, Text, Pressable, Linking, StyleSheet } from "react-native";
import { X, Navigation, Footprints, Car, ExternalLink } from "lucide-react-native";
import { Stall } from "../types";
import { useAppTheme } from "../context/ThemeContext";
import { useStore } from "../context/StoreContext";
import { getDistance, formatDistance, getTravelTime } from "../utils/distance";

interface DirectionsModalProps {
  visible: boolean;
  stall: Stall | null;
  onClose: () => void;
}

export function DirectionsModal({ visible, stall, onClose }: DirectionsModalProps) {
  const { theme } = useAppTheme();
  const { userLocation } = useStore();

  if (!stall) return null;

  const dist = getDistance(userLocation.lat, userLocation.lng, stall.lat, stall.lng);
  const walk = getTravelTime(dist, "walk");
  const drive = getTravelTime(dist, "drive");

  const openGoogleMaps = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${stall.lat},${stall.lng}`;
    Linking.openURL(url).catch(() => {});
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.header}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
              <Navigation size={18} color={theme.primary} />
              <Text style={[styles.title, { color: theme.foreground }]} numberOfLines={1}>
                Route to {stall.name}
              </Text>
            </View>
            <Pressable onPress={onClose}>
              <X size={18} color={theme.mutedForeground} />
            </Pressable>
          </View>

          <View style={[styles.infoBox, { backgroundColor: theme.secondary, borderColor: theme.border }]}>
            <Text style={[styles.addr, { color: theme.foreground }]}>{stall.address}</Text>
            <Text style={[styles.coords, { color: theme.mutedForeground }]}>
              From {userLocation.name} • {formatDistance(dist)} away
            </Text>
          </View>

          <View style={styles.modesRow}>
            <View style={[styles.modeCard, { borderColor: theme.border, backgroundColor: theme.background }]}>
              <Footprints size={18} color={theme.primary} />
              <Text style={[styles.modeVal, { color: theme.foreground }]}>{walk}</Text>
              <Text style={[styles.modeSub, { color: theme.mutedForeground }]}>On Foot</Text>
            </View>
            <View style={[styles.modeCard, { borderColor: theme.border, backgroundColor: theme.background }]}>
              <Car size={18} color={theme.primary} />
              <Text style={[styles.modeVal, { color: theme.foreground }]}>{drive}</Text>
              <Text style={[styles.modeSub, { color: theme.mutedForeground }]}>Scooter / Auto</Text>
            </View>
          </View>

          <Pressable
            onPress={openGoogleMaps}
            style={[styles.mapsBtn, { backgroundColor: theme.primary }]}
          >
            <ExternalLink size={16} color={theme.primaryForeground} />
            <Text style={[styles.mapsBtnText, { color: theme.primaryForeground }]}>
              Open Turn-by-Turn in Google Maps
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  card: { width: "100%", maxWidth: 400, borderRadius: 22, borderWidth: 1, padding: 16, gap: 12 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  title: { fontSize: 16, fontWeight: "800" },
  infoBox: { borderRadius: 14, borderWidth: 1, padding: 12, gap: 4 },
  addr: { fontSize: 13, fontWeight: "700" },
  coords: { fontSize: 12 },
  modesRow: { flexDirection: "row", gap: 10 },
  modeCard: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 12, alignItems: "center", gap: 4 },
  modeVal: { fontSize: 14, fontWeight: "800" },
  modeSub: { fontSize: 11 },
  mapsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
  },
  mapsBtnText: { fontSize: 13, fontWeight: "800" },
});

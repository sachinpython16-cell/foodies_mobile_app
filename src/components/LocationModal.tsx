import React from "react";
import { Modal, View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { MapPin, Check, X } from "lucide-react-native";
import { useAppTheme } from "../context/ThemeContext";
import { useStore } from "../context/StoreContext";

interface LocationModalProps {
  visible: boolean;
  onClose: () => void;
}

export function LocationModal({ visible, onClose }: LocationModalProps) {
  const { theme } = useAppTheme();
  const { locationPresets, userLocation, setLocation } = useStore();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.header}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <MapPin size={18} color={theme.primary} />
              <Text style={[styles.title, { color: theme.foreground }]}>Select Street Food Hub</Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <X size={18} color={theme.mutedForeground} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.list}>
            {locationPresets.map((loc) => {
              const active = userLocation.name === loc.name;
              return (
                <Pressable
                  key={loc.name}
                  onPress={() => {
                    setLocation(loc);
                    onClose();
                  }}
                  style={[
                    styles.item,
                    {
                      backgroundColor: active ? theme.secondary : theme.background,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.locName, { color: theme.foreground }]}>{loc.name}</Text>
                    <Text style={[styles.locCity, { color: theme.mutedForeground }]}>
                      {loc.city || "India"} • {loc.lat.toFixed(3)}, {loc.lng.toFixed(3)}
                    </Text>
                  </View>
                  {active ? <Check size={18} color={theme.primary} /> : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  card: { width: "100%", maxWidth: 400, borderRadius: 22, borderWidth: 1, padding: 16, gap: 12 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 16, fontWeight: "800" },
  closeBtn: { padding: 4 },
  list: { gap: 8 },
  item: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  locName: { fontSize: 14, fontWeight: "700" },
  locCity: { fontSize: 11, marginTop: 2 },
});

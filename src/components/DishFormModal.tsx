import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  Switch,
  ScrollView,
  StyleSheet,
} from "react-native";
import { X } from "lucide-react-native";
import { MenuItem } from "../types";
import { useAppTheme } from "../context/ThemeContext";

interface DishFormModalProps {
  visible: boolean;
  initialItem?: MenuItem | null;
  onClose: () => void;
  onSave: (item: Omit<MenuItem, "id">) => void;
}

const DEFAULT_IMG = "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&q=80";

export function DishFormModal({ visible, initialItem, onClose, onSave }: DishFormModalProps) {
  const { theme } = useAppTheme();

  const [name, setName] = useState("");
  const [price, setPrice] = useState("60");
  const [category, setCategory] = useState("Street Special");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(DEFAULT_IMG);
  const [isVeg, setIsVeg] = useState(true);
  const [isSignature, setIsSignature] = useState(false);

  useEffect(() => {
    if (visible) {
      setName(initialItem?.name || "");
      setPrice(initialItem ? String(initialItem.price) : "60");
      setCategory(initialItem?.category || "Street Special");
      setDescription(initialItem?.description || "");
      setImage(initialItem?.image || DEFAULT_IMG);
      setIsVeg(initialItem ? initialItem.isVeg : true);
      setIsSignature(initialItem ? Boolean(initialItem.isSignature) : false);
    }
  }, [visible, initialItem]);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      price: Math.max(10, Number(price) || 50),
      category: category.trim() || "Street Special",
      description: description.trim() || "Freshly cooked street food special.",
      image: image.trim() || DEFAULT_IMG,
      isVeg,
      isSignature,
      isSoldOut: initialItem?.isSoldOut ?? false,
      specialTagType: initialItem?.specialTagType ?? "regular",
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.foreground }]}>
              {initialItem ? "Edit Menu Dish" : "Add New Dish"}
            </Text>
            <Pressable onPress={onClose}>
              <X size={18} color={theme.mutedForeground} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Dish Name (e.g. Cheese Butter Locho)"
              placeholderTextColor={theme.mutedForeground}
              style={[styles.input, { borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
            />
            <View style={{ flexDirection: "row", gap: 8 }}>
              <TextInput
                value={price}
                onChangeText={setPrice}
                placeholder="Price (₹)"
                keyboardType="numeric"
                placeholderTextColor={theme.mutedForeground}
                style={[styles.input, { flex: 1, borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
              />
              <TextInput
                value={category}
                onChangeText={setCategory}
                placeholder="Category"
                placeholderTextColor={theme.mutedForeground}
                style={[styles.input, { flex: 1, borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
              />
            </View>
            <TextInput
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={2}
              placeholder="Dish description..."
              placeholderTextColor={theme.mutedForeground}
              style={[styles.textarea, { borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
            />
            <TextInput
              value={image}
              onChangeText={setImage}
              placeholder="Photo URL"
              placeholderTextColor={theme.mutedForeground}
              style={[styles.input, { borderColor: theme.border, color: theme.foreground, backgroundColor: theme.background }]}
            />

            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: theme.foreground }]}>Pure Veg Dish</Text>
              <Switch value={isVeg} onValueChange={setIsVeg} trackColor={{ true: theme.primary }} />
            </View>
            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: theme.foreground }]}>Mark as Signature</Text>
              <Switch value={isSignature} onValueChange={setIsSignature} trackColor={{ true: theme.primary }} />
            </View>

            <Pressable
              onPress={handleSave}
              style={[styles.saveBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={[styles.saveText, { color: theme.primaryForeground }]}>
                {initialItem ? "Save Changes" : "Add Dish to Menu"}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "center", alignItems: "center", padding: 18 },
  card: { width: "100%", maxWidth: 420, borderRadius: 22, borderWidth: 1, padding: 16, gap: 12 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 16, fontWeight: "800" },
  body: { gap: 10 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, height: 42, fontSize: 13 },
  textarea: { borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 68, textAlignVertical: "top", fontSize: 13 },
  switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 2 },
  switchLabel: { fontSize: 13, fontWeight: "700" },
  saveBtn: { paddingVertical: 13, borderRadius: 12, alignItems: "center", marginTop: 4 },
  saveText: { fontSize: 14, fontWeight: "800" },
});

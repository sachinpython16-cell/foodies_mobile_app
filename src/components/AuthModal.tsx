import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { X, Lock, Mail, User as UserIcon, Phone } from "lucide-react-native";
import { UserRole } from "../types";
import { useAppTheme } from "../context/ThemeContext";
import { useStore } from "../context/StoreContext";
import { PROMO_IMAGE } from "../utils/categories";

type AuthMode = "login" | "register" | "forgot";

interface AuthModalProps {
  visible: boolean;
  onClose: () => void;
}

const SELECTABLE_ROLES: { role: UserRole; label: string }[] = [
  { role: "consumer", label: "Consumer" },
  { role: "producer", label: "Stall Owner" },
  { role: "blogger", label: "Food Blogger" },
];

export function AuthModal({ visible, onClose }: AuthModalProps) {
  const { theme } = useAppTheme();
  const { login, register, resetPassword } = useStore();

  const [mode, setMode] = useState<AuthMode>("login");
  const [role, setRole] = useState<UserRole>("consumer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("xyz@gmail.com");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("12345");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrorMsg(null);
    setSuccessMsg(null);
    if (next === "register") {
      setRole("consumer");
      setEmail("");
      setPassword("");
    }
  };

  const handleSubmit = () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (mode === "login") {
      const res = login(email, password, role);
      if (res.ok) {
        onClose();
      } else {
        setErrorMsg(res.message || "Sign in failed.");
      }
      return;
    }

    if (mode === "register") {
      const res = register({ name, email, phone, password, role });
      if (res.ok) {
        onClose();
      } else {
        setErrorMsg(res.message || "Registration failed.");
      }
      return;
    }

    const res = resetPassword(email, password);
    if (res.ok) {
      setSuccessMsg(res.message || "Password updated.");
      setMode("login");
    } else {
      setErrorMsg(res.message || "Reset failed.");
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={[styles.backdrop, { backgroundColor: theme.overlay }]}
      >
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.heroWrap}>
            <Image source={PROMO_IMAGE} style={styles.heroImg} resizeMode="cover" />
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.card }]}
            >
              <X size={18} color={theme.foreground} />
            </Pressable>
            <View style={[styles.heroOverlayBadge, { backgroundColor: theme.primary }]}>
              <Text style={styles.heroBadgeText}>FoodiesLand Account</Text>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.formBody} keyboardShouldPersistTaps="handled">
            {/* Segmented Mode Control */}
            <View style={[styles.tabsRow, { backgroundColor: theme.secondary, borderColor: theme.border }]}>
              {(["login", "register", "forgot"] as AuthMode[]).map((m) => {
                const active = mode === m;
                return (
                  <Pressable
                    key={m}
                    onPress={() => switchMode(m)}
                    style={[
                      styles.tabBtn,
                      { backgroundColor: active ? theme.card : "transparent" },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tabText,
                        { color: active ? theme.foreground : theme.mutedForeground },
                      ]}
                    >
                      {m === "login" ? "Sign In" : m === "register" ? "Register" : "Forgot"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {mode !== "forgot" ? (
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.mutedForeground }]}>Account Type</Text>
                <View style={styles.roleRow}>
                  {SELECTABLE_ROLES.map((item) => {
                    const active = role === item.role;
                    return (
                      <Pressable
                        key={item.role}
                        onPress={() => setRole(item.role)}
                        style={[
                          styles.roleChip,
                          {
                            backgroundColor: active ? theme.primary : theme.secondary,
                            borderColor: active ? theme.primary : theme.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.roleText,
                            { color: active ? theme.primaryForeground : theme.foreground },
                          ]}
                        >
                          {item.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {mode === "register" ? (
              <>
                <View style={[styles.inputBox, { borderColor: theme.border, backgroundColor: theme.background }]}>
                  <UserIcon size={16} color={theme.mutedForeground} />
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="Full Name"
                    placeholderTextColor={theme.mutedForeground}
                    style={[styles.input, { color: theme.foreground }]}
                  />
                </View>
                <View style={[styles.inputBox, { borderColor: theme.border, backgroundColor: theme.background }]}>
                  <Phone size={16} color={theme.mutedForeground} />
                  <TextInput
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="Phone Number"
                    keyboardType="phone-pad"
                    placeholderTextColor={theme.mutedForeground}
                    style={[styles.input, { color: theme.foreground }]}
                  />
                </View>
              </>
            ) : null}

            <View style={[styles.inputBox, { borderColor: theme.border, backgroundColor: theme.background }]}>
              <Mail size={16} color={theme.mutedForeground} />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Email address (e.g. xyz@gmail.com)"
                autoCapitalize="none"
                keyboardType="email-address"
                placeholderTextColor={theme.mutedForeground}
                style={[styles.input, { color: theme.foreground }]}
              />
            </View>

            <View style={[styles.inputBox, { borderColor: theme.border, backgroundColor: theme.background }]}>
              <Lock size={16} color={theme.mutedForeground} />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder={mode === "forgot" ? "New Password" : "Password (e.g. 12345)"}
                secureTextEntry
                placeholderTextColor={theme.mutedForeground}
                style={[styles.input, { color: theme.foreground }]}
              />
            </View>

            {errorMsg ? (
              <Text style={[styles.feedback, { color: theme.destructive }]}>{errorMsg}</Text>
            ) : null}
            {successMsg ? (
              <Text style={[styles.feedback, { color: theme.primary }]}>{successMsg}</Text>
            ) : null}

            <Pressable
              onPress={handleSubmit}
              style={[styles.submitBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={[styles.submitText, { color: theme.primaryForeground }]}>
                {mode === "login"
                  ? "Sign In"
                  : mode === "register"
                  ? "Create Account"
                  : "Update Password"}
              </Text>
            </Pressable>

            <Text style={[styles.helperHint, { color: theme.mutedForeground }]}>
              Demo login: xyz@gmail.com / 12345 (Admin: admin@foodiesland.in / 12345)
            </Text>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "center", alignItems: "center", padding: 18 },
  card: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "90%",
    borderRadius: 24,
    borderWidth: 1,
    overflow: "hidden",
  },
  heroWrap: { height: 128, position: "relative" },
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
  heroOverlayBadge: {
    position: "absolute",
    bottom: 10,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  heroBadgeText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  formBody: { padding: 16, gap: 11 },
  tabsRow: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 1,
    padding: 3,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: "center",
  },
  tabText: { fontSize: 12, fontWeight: "800" },
  fieldGroup: { gap: 6 },
  label: { fontSize: 11, fontWeight: "700" },
  roleRow: { flexDirection: "row", gap: 6 },
  roleChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  roleText: { fontSize: 11, fontWeight: "700" },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  input: { flex: 1, fontSize: 13 },
  feedback: { fontSize: 12, fontWeight: "700" },
  submitBtn: {
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 2,
  },
  submitText: { fontSize: 14, fontWeight: "800" },
  helperHint: { fontSize: 11, textAlign: "center", marginTop: 2 },
});

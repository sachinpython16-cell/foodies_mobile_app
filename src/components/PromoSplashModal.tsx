import React, { useEffect, useRef } from "react";
import { Modal, View, Text, Image, Pressable, Animated, StyleSheet } from "react-native";
import { X, Sparkles, ArrowRight } from "lucide-react-native";
import { useAppTheme } from "../context/ThemeContext";
import { PROMO_IMAGE } from "../utils/categories";

interface PromoSplashModalProps {
  visible: boolean;
  onClose: () => void;
  onExplore: () => void;
}

export function PromoSplashModal({ visible, onClose, onExplore }: PromoSplashModalProps) {
  const { theme } = useAppTheme();
  const scaleAnim = useRef(new Animated.Value(0.86)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0.86);
      opacityAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, friction: 7 }),
        Animated.timing(opacityAnim, { toValue: 1, duration: 240, useNativeDriver: true }),
      ]).start();
    }
  }, [visible, scaleAnim, opacityAnim]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
        <Animated.View
          style={[
            styles.card,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
              opacity: opacityAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.imageWrap}>
            <Image source={PROMO_IMAGE} style={styles.bannerImg} resizeMode="cover" />
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.card }]}
            >
              <X size={18} color={theme.foreground} />
            </Pressable>
            <View style={[styles.tag, { backgroundColor: theme.primary }]}>
              <Sparkles size={12} color={theme.white} />
              <Text style={styles.tagText}>FOODIES LAND SPECIAL</Text>
            </View>
          </View>

          <View style={styles.content}>
            <Text style={[styles.title, { color: theme.foreground }]}>
              Discover Pure Street Food & Skip the Queue
            </Text>
            <Text style={[styles.desc, { color: theme.mutedForeground }]}>
              Explore verified local stalls across Ahmedabad, Surat, Vadodara & Bengaluru. Check live ratings, hygiene badges, and book advance pickup tokens with 0% commission.
            </Text>

            <View style={styles.actions}>
              <Pressable
                onPress={() => {
                  onClose();
                  onExplore();
                }}
                style={[styles.ctaBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={[styles.ctaText, { color: theme.primaryForeground }]}>
                  Explore Nearby Stalls
                </Text>
                <ArrowRight size={16} color={theme.primaryForeground} />
              </Pressable>
              <Pressable
                onPress={onClose}
                style={[styles.skipBtn, { borderColor: theme.border, backgroundColor: theme.secondary }]}
              >
                <Text style={[styles.skipText, { color: theme.foreground }]}>Maybe Later</Text>
              </Pressable>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    borderRadius: 24,
    borderWidth: 1,
    overflow: "hidden",
  },
  imageWrap: { height: 210, position: "relative" },
  bannerImg: { width: "100%", height: "100%" },
  closeBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  tag: {
    position: "absolute",
    bottom: 12,
    left: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  tagText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800", letterSpacing: 0.5 },
  content: { padding: 18, gap: 10 },
  title: { fontSize: 19, fontWeight: "800", lineHeight: 24 },
  desc: { fontSize: 13, lineHeight: 19 },
  actions: { gap: 8, marginTop: 6 },
  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
  },
  ctaText: { fontSize: 14, fontWeight: "800" },
  skipBtn: {
    alignItems: "center",
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  skipText: { fontSize: 13, fontWeight: "700" },
});

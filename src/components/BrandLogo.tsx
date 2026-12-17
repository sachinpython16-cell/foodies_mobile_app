import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";
import { useAppTheme } from "../context/ThemeContext";

interface BrandLogoProps {
  compact?: boolean;
  subtitle?: string;
}

export function BrandLogo({ compact = false, subtitle }: BrandLogoProps) {
  const { theme } = useAppTheme();

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: theme.primary,
            width: compact ? 32 : 38,
            height: compact ? 32 : 38,
            borderRadius: compact ? 10 : 12,
          },
        ]}
      >
        <Svg width={compact ? 18 : 22} height={compact ? 18 : 22} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7Z"
            stroke="#FFFFFF"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx="12" cy="9" r="3" fill="#FFFFFF" />
        </Svg>
      </View>
      <View>
        <View style={styles.titleRow}>
          <Text style={[styles.brandMain, { color: theme.foreground, fontSize: compact ? 16 : 18 }]}>
            Foodies
          </Text>
          <Text style={[styles.brandAccent, { color: theme.primary, fontSize: compact ? 16 : 18 }]}>
            Land
          </Text>
        </View>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: theme.mutedForeground }]} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconBox: { alignItems: "center", justifyContent: "center" },
  titleRow: { flexDirection: "row", alignItems: "center" },
  brandMain: { fontWeight: "800", letterSpacing: -0.4 },
  brandAccent: { fontWeight: "800", letterSpacing: -0.4 },
  subtitle: { fontSize: 10, fontWeight: "600", marginTop: -1 },
});

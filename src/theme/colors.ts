export interface AppTheme {
  isDark: boolean;
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  ring: string;
  success: string;
  warning: string;
  info: string;
  veg: string;
  rating: string;
  overlay: string;
  white: string;
  amberBg: string;
  destructiveBg: string;
  infoBg: string;
}

export const lightTheme: AppTheme = {
  isDark: false,
  background: "#F6FAF7",
  foreground: "#132219",
  card: "#FFFFFF",
  cardForeground: "#132219",
  popover: "#FFFFFF",
  popoverForeground: "#132219",
  primary: "#16A34A",
  primaryForeground: "#FFFFFF",
  secondary: "#ECF5EE",
  secondaryForeground: "#183322",
  muted: "#E2EFE5",
  mutedForeground: "#556B5D",
  accent: "#10B981",
  accentForeground: "#FFFFFF",
  destructive: "#DC2626",
  destructiveForeground: "#FFFFFF",
  border: "#D8E7DC",
  input: "#D8E7DC",
  ring: "#16A34A",
  success: "#16A34A",
  warning: "#D97706",
  info: "#0284C7",
  veg: "#15803D",
  rating: "#16A34A",
  overlay: "rgba(19, 34, 25, 0.72)",
  white: "#FFFFFF",
  amberBg: "#FEF3C7",
  destructiveBg: "#FEE2E2",
  infoBg: "#E0F2FE",
};

export const darkTheme: AppTheme = {
  isDark: true,
  background: "#07110B",
  foreground: "#F2F9F4",
  card: "#0D1A12",
  cardForeground: "#F2F9F4",
  popover: "#0D1A12",
  popoverForeground: "#F2F9F4",
  primary: "#22C55E",
  primaryForeground: "#041209",
  secondary: "#13261B",
  secondaryForeground: "#E8F5EC",
  muted: "#162B1F",
  mutedForeground: "#96B3A0",
  accent: "#34D399",
  accentForeground: "#041209",
  destructive: "#EF4444",
  destructiveForeground: "#FFFFFF",
  border: "#1F3B2B",
  input: "#1F3B2B",
  ring: "#22C55E",
  success: "#22C55E",
  warning: "#F59E0B",
  info: "#38BDF8",
  veg: "#22C55E",
  rating: "#22C55E",
  overlay: "rgba(4, 10, 6, 0.88)",
  white: "#FFFFFF",
  amberBg: "rgba(245, 158, 11, 0.16)",
  destructiveBg: "rgba(239, 68, 68, 0.16)",
  infoBg: "rgba(56, 189, 248, 0.16)",
};

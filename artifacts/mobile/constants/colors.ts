const palette = {
  primary: "#1E3A8A",
  primaryLight: "#3B5BDB",
  primaryDark: "#152970",
  accent: "#4ECDC4",
  accentDark: "#2BB3AB",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  gold: "#F4B740",
};

const colors = {
  light: {
    text: "#0F172A",
    tint: palette.primary,

    background: "#F6F8FB",
    foreground: "#0F172A",

    card: "#FFFFFF",
    cardForeground: "#0F172A",
    cardElevated: "#FFFFFF",

    primary: palette.primary,
    primaryForeground: "#FFFFFF",
    primaryLight: palette.primaryLight,
    primaryDark: palette.primaryDark,

    secondary: "#EEF2FF",
    secondaryForeground: palette.primary,

    muted: "#F1F5F9",
    mutedForeground: "#64748B",

    accent: palette.accent,
    accentForeground: "#073B36",
    accentDark: palette.accentDark,

    success: palette.success,
    warning: palette.warning,
    danger: palette.danger,
    gold: palette.gold,

    destructive: palette.danger,
    destructiveForeground: "#FFFFFF",

    border: "#E2E8F0",
    input: "#E2E8F0",

    overlay: "rgba(15, 23, 42, 0.55)",
  },
  radius: 16,
};

export default colors;

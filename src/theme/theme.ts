
import { ThemeColors } from "../types";

export const getTheme = (colors: ThemeColors) => ({
  colors,

  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },

  radius: {
    sm: 8,
    md: 14,
    lg: 20,
    xl: 26,
  },

  typography: {
    small: 12,
    regular: 14,
    medium: 16,
    large: 20,
    heading: 26,
  },
});

export type AppTheme = ReturnType<typeof getTheme>;

// Centralized design tokens consumed via styled-components ThemeProvider.
export const theme = {
  colors: {
    bg: "#0D0E11",
    bgGlow: "#16131f",
    panel: "#15171C",
    card: "#181B21",
    cardHover: "#1E222A",
    border: "#262A33",
    borderStrong: "#363B47",
    text: "#E8EAEF",
    textDim: "#9AA0AD",
    textFaint: "#646B7A",
    accent: "#E8C36B", // warm gold signal
    accentDim: "#8A7430",
  },
  // Environment-coded colors, reused by badges, the switcher and the glow.
  env: {
    development: "#5B9DFF",
    stage: "#F2B544",
    production: "#3FD17A",
  },
  status: {
    healthy: "#3FD17A",
    degraded: "#F2B544",
    down: "#FF5C6C",
    deploying: "#5B9DFF",
  },
  font: {
    display: "'Bricolage Grotesque', sans-serif",
    body: "'IBM Plex Sans', sans-serif",
    mono: "'IBM Plex Mono', monospace",
  },
  radius: {
    sm: "8px",
    md: "10px",
    lg: "14px",
    xl: "18px",
  },
  maxWidth: "1180px",
};

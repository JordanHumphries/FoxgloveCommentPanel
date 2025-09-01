import { createTheme, Theme, alpha, darken } from "@mui/material/styles";

export type Scheme = "light" | "dark";

const L = {
  primary: "#5933F2",
  textPrimary: "#111C2D",
  textSecondary: "#5D6676",
  bgDefault: "#F7F8FA",
  bgPaper: "#FFFFFF", // outer card
  frame:  "#FFFFFF", // inner frame
  divider: "rgba(17,28,45,0.14)",
  focus: "#6B57F5",
  placeholder: "rgba(17,28,45,0.42)",
};

const D = {
  primary: "#8F7BFF",
  textPrimary: "#FFFFFF",
  textSecondary: "rgba(255,255,255,0.72)",
  bgDefault: "#0F1115",
  bgPaper: "#161A21",      // outer card
  frame:  "#29292C",       // inner frame = rgb(41,41,44)
  divider: "rgba(255,255,255,0.14)",
  focus: "#8F7BFF",
  placeholder: "rgba(255,255,255,0.52)",
};

export function createFoxgloveTheme(mode: Scheme): Theme {
  const t = mode === "dark" ? D : L;

  return createTheme({
    palette: {
      mode,
      primary: { main: t.primary, contrastText: "#fff" },
      text: { primary: t.textPrimary, secondary: t.textSecondary },
      background: { default: t.bgDefault, paper: t.bgPaper },
      divider: t.divider,
    },
    shape: { borderRadius: 4 },
    typography: {
      fontFamily: "Inter, Roboto, Arial, sans-serif",
      fontSize: 13,
      button: { textTransform: "none", fontWeight: 600, letterSpacing: 0 },
      body1: { fontSize: 13 },
      body2: { fontSize: 12.5 },
    } as any,
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { backgroundColor: t.bgDefault, color: t.textPrimary },
          "*:focus-visible": { outline: `2px solid ${t.focus}`, outlineOffset: 2 },

          /* utility classes */
          ".fox-panel-card": {
            backgroundColor: t.bgPaper,
            color: t.textPrimary,
            border: `1px solid ${t.divider}`,
            borderRadius: 4,
            boxShadow: "none",
          },
          ".fox-panel-frame": {
            backgroundColor: t.frame,     // <- grey in dark
            color: t.textPrimary,
            border: `1px solid ${t.divider}`,
            borderRadius: 4,
            overflowY: "auto",
            overflowX: "hidden",
          },
        },
      },

      MuiPaper: {
        styleOverrides: {
          root: { boxShadow: "none", backgroundColor: t.bgPaper },
          outlined: { borderColor: t.divider, borderWidth: 1, borderStyle: "solid" },
        },
      },

      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 4, fontWeight: 600, boxShadow: "none" },
          containedPrimary: {
            backgroundColor: t.primary,
            "&:hover": { backgroundColor: darken(t.primary, 0.04) },
            "&:active": { backgroundColor: darken(t.primary, 0.08) },
          },
          outlined: {
            borderColor: t.divider,
            "&:hover": { borderColor: t.divider, backgroundColor: alpha(t.textPrimary, 0.04) },
          },
          sizeSmall: { padding: "4px 10px", fontSize: 12.5 },
          sizeMedium: { padding: "6px 14px", fontSize: 13 },
        },
      },

      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 4,
            "& fieldset": { borderColor: t.divider, borderWidth: 1 },
            "&:hover fieldset": { borderColor: t.divider },
            "&.Mui-focused fieldset": { borderColor: t.focus, borderWidth: 2 },
          },
          input: {
            color: t.textPrimary,
            "&::placeholder": { color: t.placeholder, opacity: 1 },
          },
        },
      },

      MuiInputLabel: { styleOverrides: { root: { color: t.textSecondary } } },
      MuiDivider: { styleOverrides: { root: { borderColor: t.divider } } },
      MuiTableCell: {
        styleOverrides: {
          root: { borderBottomColor: t.divider, fontSize: 12.5, padding: "6px 10px" },
          head: { fontWeight: 700, fontSize: 13 },
        },
      },
    },
  });
}

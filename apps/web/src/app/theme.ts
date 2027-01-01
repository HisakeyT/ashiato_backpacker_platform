import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    primary: { main: "#285C4D" },
    background: { default: "#F8F6F1", paper: "#FFFFFF" },
    text: { primary: "#202C28", secondary: "#58655D" },
    divider: "#DFE4DC",
    error: { main: "#B45349" },
    action: { selected: "#E5EDE6" },
  },
  typography: {
    fontFamily: 'system-ui, -apple-system, "Noto Sans JP", "Noto Sans CJK JP", sans-serif',
    h4: { fontSize: "1.75rem", fontWeight: 700 },
    h5: { fontSize: "1.25rem", fontWeight: 700 },
    h6: { fontSize: "1rem", fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButtonBase: {
      styleOverrides: {
        root: { "&.Mui-focusVisible": { outline: "3px solid #285C4D", outlineOffset: 3 } },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { minHeight: 44, borderRadius: 8 },
        contained: { boxShadow: "none" },
      },
    },
    MuiIconButton: { styleOverrides: { root: { minWidth: 44, minHeight: 44 } } },
    MuiMenuItem: { styleOverrides: { root: { minHeight: 44 } } },
    MuiOutlinedInput: {
      styleOverrides: { root: { borderRadius: 8 }, notchedOutline: { borderColor: "#58655D" } },
    },
    MuiCard: {
      styleOverrides: { root: { border: "1px solid #DFE4DC", boxShadow: "0 2px 8px #202C280A" } },
    },
    MuiCssBaseline: {
      styleOverrides: { ":focus-visible": { outline: "3px solid #285C4D", outlineOffset: 3 } },
    },
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
    },
  },
});

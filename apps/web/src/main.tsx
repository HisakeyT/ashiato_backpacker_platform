import { CssBaseline, ThemeProvider } from "@mui/material";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";

import { AuthProvider } from "./app/providers/AuthProvider";
import { FlashProvider } from "./app/providers/FlashProvider";
import { router } from "./app/routes";
import { theme } from "./app/theme";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <FlashProvider>
          <RouterProvider router={router} />
        </FlashProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
);

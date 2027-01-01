import { Box, Container } from "@mui/material";
import { Outlet, useLocation } from "react-router-dom";

import { Footer } from "../components/layout/Footer";
import { Header } from "../components/layout/Header";

export function AppLayout() {
  const pathname = useLocation();
  const isFullScreen = pathname.pathname === "/";

  return (
    <Box
      className="AppLayout"
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.default",
      }}
    >
      <Header />

      {isFullScreen ? (
        <Box component="main" sx={{ flex: 1 }}>
          <Outlet />
        </Box>
      ) : (
        <Container
          className="AppLayout__content"
          component="main"
          maxWidth={pathname.pathname === "/travels" ? "xl" : "lg"}
          sx={{ flex: 1, py: { xs: 2, md: 3 }, px: { xs: 2, md: 3 } }}
        >
          <Outlet />
        </Container>
      )}

      <Footer />
    </Box>
  );
}

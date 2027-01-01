import { AppBar, Box, Toolbar, Typography } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../app/providers/useAuth";
import logoMark from "../../assets/logo-mark.png";
import { SERVICE_NAME } from "../../constants/site.ts";
import { DesktopNav, MobileNav } from "./HeaderNav";

export function Header() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => {
    navigate("/", { replace: true, flushSync: true });
    logout();
  };
  const navProps = { isAuthenticated, nickname: user?.nickname, onLogout: handleLogout };

  return (
    <AppBar
      className="Header"
      position="sticky"
      elevation={0}
      color="default"
      sx={{ bgcolor: "background.paper", boxShadow: "inset 0 -1px #DFE4DC" }}
    >
      <Toolbar sx={{ minHeight: { xs: 56, sm: 56, md: 64 }, px: { xs: 2, md: 3 }, gap: 2 }}>
        <Typography
          variant="h6"
          component={Link}
          to={isAuthenticated ? "/travels" : "/"}
          sx={{
            fontSize: { xs: "1.5rem", md: "1.6rem" },
            fontWeight: 700,
            color: "primary.main",
            display: "flex",
            alignItems: "center",
            gap: 1,
            textDecoration: "none",
            mr: { md: 4 },
          }}
        >
          <Box
            component="img"
            src={logoMark}
            alt=""
            sx={{ width: 32, height: 32, objectFit: "contain" }}
          />
          {SERVICE_NAME}
        </Typography>
        <DesktopNav {...navProps} />
        <MobileNav {...navProps} />
      </Toolbar>
    </AppBar>
  );
}

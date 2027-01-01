import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import MenuIcon from "@mui/icons-material/Menu";
import {
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  MenuList,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

import { SERVICE_NAME } from "../../constants/site";

type HeaderNavProps = {
  isAuthenticated: boolean;
  nickname?: string;
  onLogout: () => void;
};

const navigationSx = {
  fontSize: "1rem",
  fontWeight: 600,
  color: "text.secondary",
  '&[aria-current="page"]': {
    color: "primary.main",
    bgcolor: "action.selected",
    borderBottom: "3px solid",
    borderColor: "primary.main",
  },
};

const NavigationLinks = ({
  isAuthenticated,
  onClose,
}: {
  isAuthenticated: boolean;
  onClose?: () => void;
}) =>
  isAuthenticated ? (
    <Button component={NavLink} to="/travels" onClick={onClose} sx={navigationSx}>
      旅の計画
    </Button>
  ) : (
    <>
      <Button component={Link} to="/login" onClick={onClose}>
        ログイン
      </Button>
      <Button component={Link} to="/register" variant="outlined" onClick={onClose}>
        新規登録
      </Button>
    </>
  );

const DesktopAccount = ({ nickname, onLogout }: Pick<HeaderNavProps, "nickname" | "onLogout">) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const closeMenu = () => setAnchorEl(null);
  return (
    <Box sx={{ ml: "auto" }}>
      <Button
        aria-haspopup="menu"
        aria-controls={anchorEl ? "account-menu" : undefined}
        aria-expanded={Boolean(anchorEl)}
        onClick={(event) => setAnchorEl(event.currentTarget)}
        endIcon={<ExpandMoreIcon />}
      >
        アカウント
      </Button>
      <Menu
        id="account-menu"
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={closeMenu}
        slotProps={{ list: { "aria-label": "アカウント" } }}
      >
        <Typography
          component="li"
          role="presentation"
          sx={{ px: 2, py: 1, maxWidth: 280, overflowWrap: "anywhere", listStyle: "none" }}
        >
          {nickname}
        </Typography>
        <Divider component="li" />
        <MenuItem
          onClick={() => {
            closeMenu();
            onLogout();
          }}
        >
          ログアウト
        </MenuItem>
      </Menu>
    </Box>
  );
};

export const DesktopNav = ({ isAuthenticated, nickname, onLogout }: HeaderNavProps) => (
  <Box
    component="nav"
    aria-label="メインナビゲーション"
    sx={{
      display: { xs: "none", md: "flex" },
      flex: 1,
      alignItems: "center",
      justifyContent: isAuthenticated ? "flex-start" : "flex-end",
      gap: 2,
    }}
  >
    <NavigationLinks isAuthenticated={isAuthenticated} />
    {isAuthenticated && <DesktopAccount nickname={nickname} onLogout={onLogout} />}
  </Box>
);

const MobileAccount = ({ nickname, onLogout }: Pick<HeaderNavProps, "nickname" | "onLogout">) => (
  <>
    <Divider sx={{ my: 2 }} />
    <Typography variant="body2" color="text.secondary">
      アカウント
    </Typography>
    <Typography sx={{ py: 1, overflowWrap: "anywhere" }}>{nickname}</Typography>
    <MenuList aria-label="アカウント">
      <MenuItem
        onClick={() => {
          onLogout();
        }}
      >
        ログアウト
      </MenuItem>
    </MenuList>
  </>
);

export const MobileNav = ({ isAuthenticated, nickname, onLogout }: HeaderNavProps) => {
  const [open, setOpen] = useState(false);
  const isDesktop = useMediaQuery(useTheme().breakpoints.up("md"));
  const closeMenu = () => setOpen(false);
  return (
    <Box sx={{ display: { xs: "flex", md: "none" }, ml: "auto" }}>
      <IconButton
        color="primary"
        aria-label="メニューを開く"
        aria-expanded={open && !isDesktop}
        aria-controls={open ? "mobile-navigation" : undefined}
        onClick={() => setOpen(true)}
      >
        <MenuIcon />
      </IconButton>
      <Drawer
        open={open && !isDesktop}
        onClose={closeMenu}
        slotProps={{ paper: { sx: { width: "min(316px, 85vw)" } } }}
      >
        <Box id="mobile-navigation" component="nav" aria-label="メインナビゲーション" sx={{ p: 2 }}>
          <Box
            sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}
          >
            <Typography color="primary" sx={{ fontWeight: 700, fontSize: 23 }}>
              {SERVICE_NAME}
            </Typography>
            <IconButton aria-label="メニューを閉じる" onClick={closeMenu}>
              <CloseIcon />
            </IconButton>
          </Box>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <NavigationLinks isAuthenticated={isAuthenticated} onClose={closeMenu} />
          </Box>
          {isAuthenticated && (
            <MobileAccount
              nickname={nickname}
              onLogout={() => {
                closeMenu();
                onLogout();
              }}
            />
          )}
        </Box>
      </Drawer>
    </Box>
  );
};

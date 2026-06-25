import DarkModeIcon from "@mui/icons-material/DarkMode"
import LightModeIcon from "@mui/icons-material/LightMode"
import LogoutIcon from "@mui/icons-material/Logout"
import MenuIcon from "@mui/icons-material/Menu"
import {
  AppBar,
  Box,
  Button,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import React, { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"
import { useThemeStore } from "@/store/themeStore"

const Navbar = () => {
  const { user, logout } = useAuthStore()
  const { mode, toggle } = useThemeStore()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down("md"))
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  const getNavItems = () => {
    if (user) {
      return [
        { name: "Upload", path: "/upload" },
        { name: "Profile", path: "/profile" },
      ]
    }
    return [
      { name: "Home", path: "/" },
      { name: "Login", path: "/login" },
      { name: "Sign Up", path: "/signup" },
    ]
  }

  const navItems = getNavItems()

  return (
    <>
      <AppBar
        position="static"
        elevation={0}
        sx={{ bgcolor: "background.paper", borderBottom: 1, borderColor: "divider" }}
      >
        <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
          <Typography
            variant="h6"
            component={Link}
            to={user ? "/upload" : "/"}
            sx={{ fontWeight: 600, color: "primary.main", textDecoration: "none" }}
          >
            MediSnap
          </Typography>

          <Stack direction="row" spacing={1} alignItems="center">
            <IconButton onClick={toggle} size="small" sx={{ color: "text.secondary" }}>
              {mode === "dark" ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>

            {isMobile ? (
              <IconButton edge="end" onClick={() => setDrawerOpen(true)} sx={{ color: "text.secondary" }}>
                <MenuIcon />
              </IconButton>
            ) : (
              <>
                {navItems.map((item) => (
                  <Button
                    key={item.name}
                    component={Link}
                    to={item.path}
                    sx={{ color: "text.primary", textTransform: "none" }}
                  >
                    {item.name}
                  </Button>
                ))}
                {user && (
                  <Button
                    onClick={handleLogout}
                    startIcon={<LogoutIcon />}
                    sx={{ color: "text.secondary", textTransform: "none" }}
                  >
                    Logout
                  </Button>
                )}
              </>
            )}
          </Stack>
        </Toolbar>
      </AppBar>

      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)} PaperProps={{ sx: { width: 240 } }}>
        <Box sx={{ width: "100%", pt: 2 }} onClick={() => setDrawerOpen(false)}>
          <List>
            {navItems.map((item) => (
              <ListItem key={item.name} disablePadding>
                <ListItemButton component={Link} to={item.path} sx={{ py: 1.5 }}>
                  <ListItemText primary={item.name} />
                </ListItemButton>
              </ListItem>
            ))}
            {user && (
              <ListItem disablePadding>
                <ListItemButton onClick={handleLogout} sx={{ py: 1.5 }}>
                  <ListItemText primary="Logout" />
                </ListItemButton>
              </ListItem>
            )}
          </List>
        </Box>
      </Drawer>
    </>
  )
}

export default Navbar

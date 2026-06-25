import { Box, CircularProgress, CssBaseline, createTheme, ThemeProvider } from "@mui/material"
import React, { lazy, Suspense, useEffect, useState } from "react"
import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom"
import { Toaster } from "sonner"
import Navbar from "@/components/Navbar"
import ProtectedRoute from "@/components/ProtectedRoute"
import { useAuthStore } from "@/store/authStore"
import { useThemeStore } from "@/store/themeStore"

const Home = lazy(() => import("@/components/Home"))
const Login = lazy(() => import("@/components/Login"))
const Signup = lazy(() => import("@/components/Signup"))
const UploadPage = lazy(() => import("@/components/UploadPage"))
const Details = lazy(() => import("@/components/Details"))
const ProfilePage = lazy(() => import("@/components/ProfilePage"))

const PageLoader = () => (
  <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
    <CircularProgress />
  </Box>
)

const App = () => {
  const { user, initialized, init } = useAuthStore()
  const { mode } = useThemeStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    init().finally(() => setLoading(false))
  }, [])

  const theme = createTheme({
    palette: {
      mode,
      primary: { main: "#4361EE" },
      secondary: { main: "#3A56D4" },
      ...(mode === "dark"
        ? {
            background: { default: "#121212", paper: "#1E1E1E" },
          }
        : {
            background: { default: "#fafafa", paper: "#FFFFFF" },
          }),
    },
    typography: {
      fontFamily: "'Inter', 'Roboto', 'Helvetica', sans-serif",
    },
    shape: { borderRadius: 12 },
  })

  if (loading || !initialized) {
    return <PageLoader />
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Navbar />
        <Toaster richColors position="top-center" closeButton />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
            <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <Signup />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <UploadPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/upload"
              element={
                <ProtectedRoute>
                  <UploadPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/processed-data"
              element={
                <ProtectedRoute>
                  <Details />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Suspense>
      </Router>
    </ThemeProvider>
  )
}

export default App

import { Google as GoogleIcon } from "@mui/icons-material"
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CssBaseline,
  Divider,
  FormControl,
  FormControlLabel,
  FormLabel,
  Link,
  Card as MuiCard,
  Stack,
  TextField,
  Typography,
} from "@mui/material"
import { styled } from "@mui/material/styles"
import type React from "react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"

const Card = styled(MuiCard)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignSelf: "center",
  width: "100%",
  padding: theme.spacing(4),
  gap: theme.spacing(2),
  margin: "auto",
  maxWidth: "450px",
  boxShadow: "hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px",
}))

const SignInContainer = styled(Stack)({
  minHeight: "100vh",
  padding: 2,
  justifyContent: "center",
  alignItems: "center",
})

const Login = () => {
  const [email, setEmail] = useState("")
  const [emailError, setEmailError] = useState("")
  const [password, setPassword] = useState("")
  const [passwordError, setPasswordError] = useState("")
  const { login, loading, error } = useAuthStore()
  const navigate = useNavigate()

  const validate = () => {
    let valid = true
    if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError("Please enter a valid email.")
      valid = false
    } else setEmailError("")
    if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters.")
      valid = false
    } else setPasswordError("")
    return valid
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    try {
      await login(email, password)
      navigate("/upload")
    } catch {
      /* error is in store */
    }
  }

  const handleGoogleLogin = async () => {
    navigate("/upload")
  }

  return (
    <>
      <CssBaseline />
      <SignInContainer>
        <Card>
          <Typography variant="h4" textAlign="center">
            Sign In
          </Typography>
          {error && <Alert severity="error">{error}</Alert>}
          <Box component="form" onSubmit={handleLogin} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <FormControl>
              <FormLabel>Email</FormLabel>
              <TextField
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={!!emailError}
                helperText={emailError}
                fullWidth
              />
            </FormControl>
            <FormControl>
              <FormLabel>Password</FormLabel>
              <TextField
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={!!passwordError}
                helperText={passwordError}
                fullWidth
              />
            </FormControl>
            <FormControlLabel control={<Checkbox />} label="Remember me" />
            <Button type="submit" variant="contained" fullWidth disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </Box>
          <Link component="button" variant="body2" sx={{ textAlign: "center", mt: 1 }}>
            Forgot password?
          </Link>
          <Divider>or</Divider>
          <Button
            variant="outlined"
            fullWidth
            onClick={handleGoogleLogin}
            startIcon={<GoogleIcon />}
            disabled={loading}
          >
            Sign in with Google
          </Button>
          <Typography variant="body2" sx={{ textAlign: "center", mt: 2 }}>
            Don't have an account?{" "}
            <Link href="/signup" variant="body2">
              Sign up
            </Link>
          </Typography>
        </Card>
      </SignInContainer>
    </>
  )
}

export default Login

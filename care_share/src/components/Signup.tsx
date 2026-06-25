import {
  Alert,
  Box,
  Button,
  CssBaseline,
  FormControl,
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

const SignUpContainer = styled(Stack)({
  minHeight: "100vh",
  padding: 2,
  justifyContent: "center",
  alignItems: "center",
})

const Signup = () => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [emailError, setEmailError] = useState("")
  const [passwordError, setPasswordError] = useState("")
  const { signup, loading, error } = useAuthStore()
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

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    try {
      await signup(email, password, name)
      navigate("/upload")
    } catch {
      /* error is in store */
    }
  }

  return (
    <>
      <CssBaseline />
      <SignUpContainer>
        <Card>
          <Typography variant="h4" textAlign="center">
            Create Account
          </Typography>
          {error && <Alert severity="error">{error}</Alert>}
          <Box component="form" onSubmit={handleSignup} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <FormControl>
              <FormLabel>Full Name</FormLabel>
              <TextField value={name} onChange={(e) => setName(e.target.value)} fullWidth />
            </FormControl>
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
            <Button type="submit" variant="contained" fullWidth disabled={loading}>
              {loading ? "Creating account..." : "Sign Up"}
            </Button>
          </Box>
          <Typography variant="body2" sx={{ textAlign: "center", mt: 2 }}>
            Already have an account?{" "}
            <Link href="/login" variant="body2">
              Sign in
            </Link>
          </Typography>
        </Card>
      </SignUpContainer>
    </>
  )
}

export default Signup

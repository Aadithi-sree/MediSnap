import type React from "react"
import { Navigate } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuthStore()
  return user ? <>{children}</> : <Navigate to="/login" />
}

export default ProtectedRoute

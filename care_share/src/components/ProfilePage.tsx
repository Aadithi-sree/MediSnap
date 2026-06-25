import ArrowBackIcon from "@mui/icons-material/ArrowBack"
import EditIcon from "@mui/icons-material/Edit"
import SaveIcon from "@mui/icons-material/Save"
import { Avatar, Box, Button, IconButton, Paper, TextField, Typography } from "@mui/material"
import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { useAuthStore } from "@/store/authStore"

const ProfilePage = () => {
  const { user, logout, updateProfile } = useAuthStore()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ display_name: "", blood_group: "", age: "", sex: "", height: "", weight: "" })

  useEffect(() => {
    if (user) {
      setForm({
        display_name: user.display_name || "",
        blood_group: user.blood_group || "",
        age: user.age?.toString() || "",
        sex: user.sex || "",
        height: user.height || "",
        weight: user.weight?.toString() || "",
      })
    }
  }, [user])

  const handleSave = async () => {
    try {
      await updateProfile({
        display_name: form.display_name,
        blood_group: form.blood_group,
        age: form.age ? parseInt(form.age) : null,
        sex: form.sex,
        height: form.height,
        weight: form.weight ? parseFloat(form.weight) : null,
      })
      setEditing(false)
      toast.success("Profile updated!")
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  if (!user) return null

  return (
    <Box sx={{ minHeight: "100vh", px: 3, py: 4, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Box sx={{ alignSelf: "flex-start", display: "flex", alignItems: "center", gap: 1 }}>
        <IconButton onClick={() => navigate(-1)}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" fontWeight="bold">
          Profile
        </Typography>
      </Box>

      <Avatar
        src={user.avatar_url || undefined}
        alt={user.display_name || "User"}
        sx={{ width: 100, height: 100, mb: 3, mt: 2 }}
      />

      <Paper
        elevation={0}
        sx={{ bgcolor: "action.hover", borderRadius: 2, px: 3, py: 2, width: "100%", maxWidth: 400, mb: 4 }}
      >
        {editing ? (
          <Box
            component="form"
            sx={{ display: "flex", flexDirection: "column", gap: 2 }}
            onSubmit={(e) => {
              e.preventDefault()
              handleSave()
            }}
          >
            <TextField
              label="Name"
              size="small"
              value={form.display_name}
              onChange={(e) => setForm({ ...form, display_name: e.target.value })}
            />
            <TextField
              label="Blood Group"
              size="small"
              value={form.blood_group}
              onChange={(e) => setForm({ ...form, blood_group: e.target.value })}
            />
            <TextField
              label="Age"
              size="small"
              type="number"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
            />
            <TextField
              label="Sex"
              size="small"
              value={form.sex}
              onChange={(e) => setForm({ ...form, sex: e.target.value })}
            />
            <TextField
              label="Height"
              size="small"
              value={form.height}
              onChange={(e) => setForm({ ...form, height: e.target.value })}
            />
            <TextField
              label="Weight (kg)"
              size="small"
              type="number"
              value={form.weight}
              onChange={(e) => setForm({ ...form, weight: e.target.value })}
            />
            <Button type="submit" variant="contained" startIcon={<SaveIcon />}>
              Save
            </Button>
          </Box>
        ) : (
          <>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {user.display_name || user.email}
              </Typography>
              <IconButton size="small" onClick={() => setEditing(true)}>
                <EditIcon fontSize="small" />
              </IconButton>
            </Box>
            {[
              { label: "Email", value: user.email },
              { label: "Blood Group", value: user.blood_group || "—" },
              { label: "Age", value: user.age || "—" },
              { label: "Sex", value: user.sex || "—" },
              { label: "Height", value: user.height || "—" },
              { label: "Weight", value: user.weight ? `${user.weight} kg` : "—" },
            ].map((item, idx) => (
              <Box key={idx} sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                <Typography sx={{ color: "text.secondary" }}>{item.label}</Typography>
                <Typography fontWeight="medium">{item.value}</Typography>
              </Box>
            ))}
          </>
        )}
      </Paper>

      <Typography
        color="error"
        fontWeight="bold"
        sx={{ cursor: "pointer", textDecoration: "underline" }}
        onClick={handleLogout}
      >
        Logout
      </Typography>
    </Box>
  )
}

export default ProfilePage

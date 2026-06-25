import AddIcon from "@mui/icons-material/Add"
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline"
import PersonIcon from "@mui/icons-material/Person"
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from "@mui/material"
import React, { useEffect, useState } from "react"
import { toast } from "sonner"
import { useHealthStore } from "@/store/healthStore"

const FamilyMembers = () => {
  const { familyMembers, fetchFamily, addFamilyMember, deleteFamilyMember } = useHealthStore()
  const [name, setName] = useState("")
  const [relation, setRelation] = useState("")
  const [age, setAge] = useState("")
  const [bloodGroup, setBloodGroup] = useState("")

  useEffect(() => {
    fetchFamily()
  }, [])

  const handleAdd = async () => {
    if (!name) return
    try {
      await addFamilyMember({ name, relation, age: age ? parseInt(age) : null, blood_group: bloodGroup })
      setName("")
      setRelation("")
      setAge("")
      setBloodGroup("")
      toast.success("Family member added!")
      fetchFamily()
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  const getAvatarColor = (name: string) => {
    const colors = ["#4361EE", "#3A56D4", "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7", "#DDA0DD"]
    let hash = 0
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
    return colors[Math.abs(hash) % colors.length]
  }

  return (
    <Box>
      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3, borderRadius: 2, border: 1, borderColor: "divider" }}>
        <Typography variant="h6" sx={{ fontWeight: 500, mb: 2 }}>
          Add Family Member
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Relation</InputLabel>
              <Select value={relation} label="Relation" onChange={(e) => setRelation(e.target.value)}>
                <MenuItem value="Spouse">Spouse</MenuItem>
                <MenuItem value="Parent">Parent</MenuItem>
                <MenuItem value="Child">Child</MenuItem>
                <MenuItem value="Sibling">Sibling</MenuItem>
                <MenuItem value="Grandparent">Grandparent</MenuItem>
                <MenuItem value="Friend">Friend</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <TextField
              fullWidth
              size="small"
              label="Age"
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <TextField
              fullWidth
              size="small"
              label="Blood Group"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd} disabled={!name}>
              Add Member
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        {familyMembers.map((member) => (
          <Card key={member.id} sx={{ borderRadius: 2 }}>
            <CardContent
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                py: 1.5,
                "&:last-child": { pb: 1.5 },
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Avatar sx={{ bgcolor: getAvatarColor(member.name), width: 48, height: 48 }}>
                  <PersonIcon />
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    {member.name}
                  </Typography>
                  <Box sx={{ display: "flex", gap: 0.5, mt: 0.5, flexWrap: "wrap" }}>
                    <Chip label={member.relation} size="small" variant="outlined" sx={{ height: 22 }} />
                    {member.age && (
                      <Chip label={`${member.age} yrs`} size="small" variant="outlined" sx={{ height: 22 }} />
                    )}
                    {member.blood_group && (
                      <Chip label={member.blood_group} size="small" variant="outlined" sx={{ height: 22 }} />
                    )}
                  </Box>
                </Box>
              </Box>
              <IconButton
                size="small"
                onClick={() => {
                  deleteFamilyMember(member.id)
                  fetchFamily()
                }}
                sx={{ color: "error.main" }}
              >
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </CardContent>
          </Card>
        ))}
        {familyMembers.length === 0 && (
          <Typography variant="body2" sx={{ color: "text.secondary", textAlign: "center", py: 2 }}>
            No family members added yet.
          </Typography>
        )}
      </Box>
    </Box>
  )
}

export default FamilyMembers

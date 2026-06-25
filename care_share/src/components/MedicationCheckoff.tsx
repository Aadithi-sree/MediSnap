import AccessTimeIcon from "@mui/icons-material/AccessTime"
import CheckCircleIcon from "@mui/icons-material/CheckCircle"
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline"
import { Box, Chip, IconButton, Paper, Typography } from "@mui/material"
import React, { useState } from "react"
import { toast } from "sonner"
import { useMedicationStore } from "@/store/medicationStore"
import type { Medication } from "@/types"

interface Props {
  medications: Medication[]
  prescriptionId: number
}

const MedicationCheckoff = ({ medications }: Props) => {
  const { logMedication } = useMedicationStore()
  const [checkedMeds, setCheckedMeds] = useState<Record<number, boolean>>({})
  const today = new Date().toLocaleDateString()

  const getCurrentTimeSlot = () => {
    const hour = new Date().getHours()
    if (hour < 12) return "Morning"
    if (hour < 17) return "Afternoon"
    return "Evening"
  }

  const handleCheck = async (medication: Medication) => {
    setCheckedMeds((prev) => ({ ...prev, [medication.id]: true }))
    try {
      await logMedication(medication.id, "taken")
      toast.success(`${medication.medicine_name} marked as taken`)
    } catch {
      toast.error("Failed to log medication")
    }
  }

  const parseDosageSlots = (dosage: string) => {
    const parts = dosage.split(" ")
    const pattern = parts.length > 1 ? parts[parts.length - 1] : dosage
    const doses = pattern.split("-").map(Number)
    const slots = []
    if (doses.length >= 1 && doses[0] > 0) slots.push("Morning")
    if (doses.length >= 2 && doses[1] > 0) slots.push("Afternoon")
    if (doses.length >= 3 && doses[2] > 0) slots.push("Evening")
    return slots.length > 0 ? slots : ["Daily"]
  }

  const currentSlot = getCurrentTimeSlot()

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3, borderRadius: 2, border: 1, borderColor: "divider" }}>
      <Typography variant="h6" sx={{ fontWeight: 500, mb: 1 }}>
        Today's Medication Check-off
      </Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
        {today} &bull; {currentSlot} dose
      </Typography>

      {medications.map((med) => {
        const slots = parseDosageSlots(med.dosage)

        return (
          <Box
            key={med.id}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              p: 1.5,
              mb: 1,
              borderRadius: 2,
              border: 1,
              borderColor: "divider",
              bgcolor: checkedMeds[med.id] ? "action.selected" : "transparent",
            }}
          >
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {med.medicine_name}
              </Typography>
              <Box sx={{ display: "flex", gap: 0.5, mt: 0.5 }}>
                {slots.map((slot) => (
                  <Chip
                    key={slot}
                    label={slot}
                    size="small"
                    variant="outlined"
                    icon={<AccessTimeIcon sx={{ fontSize: "14px !important" }} />}
                    color={slot === currentSlot ? "primary" : "default"}
                    sx={{ height: 22, "& .MuiChip-label": { px: 0.5 } }}
                  />
                ))}
              </Box>
            </Box>
            <IconButton
              onClick={() => handleCheck(med)}
              disabled={checkedMeds[med.id]}
              color={checkedMeds[med.id] ? "success" : "default"}
            >
              {checkedMeds[med.id] ? <CheckCircleIcon /> : <CheckCircleOutlineIcon />}
            </IconButton>
          </Box>
        )
      })}
    </Paper>
  )
}

export default MedicationCheckoff

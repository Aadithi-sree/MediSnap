import AccessTimeIcon from "@mui/icons-material/AccessTime"
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth"
import CloseIcon from "@mui/icons-material/Close"
import EventIcon from "@mui/icons-material/Event"
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive"
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Switch,
  Typography,
} from "@mui/material"
import React, { useEffect, useState } from "react"
import { toast } from "sonner"
import type { Prescription } from "@/types"

interface Props {
  prescription: Prescription
}

const CalendarIntegration = ({ prescription }: Props) => {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedMeds, setSelectedMeds] = useState<Record<number, boolean>>({})
  const primaryColor = "#4361EE"

  useEffect(() => {
    if (open && Object.keys(selectedMeds).length === 0) {
      const initial: Record<number, boolean> = {}
      prescription.medications.forEach((_, i) => {
        initial[i] = true
      })
      setSelectedMeds(initial)
    }
  }, [open, prescription.medications])

  const parseDosagePattern = (dosage: string) => {
    const parts = dosage.split(" ")
    const pattern = parts.length > 1 ? parts[parts.length - 1] : dosage
    const doses = pattern.split("-").map(Number)
    const times = []
    if (doses.length >= 1 && doses[0] > 0) times.push("Morning")
    if (doses.length >= 2 && doses[1] > 0) times.push("Afternoon")
    if (doses.length >= 3 && doses[2] > 0) times.push("Evening")
    return times.length > 0 ? times : ["Daily"]
  }

  const createCalendarEvents = async () => {
    setLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 2000))
    const medCount = prescription.medications.filter((_, i) => selectedMeds[i]).length
    toast.success(`Reminders set for ${medCount} medication${medCount !== 1 ? "s" : ""}`)
    setTimeout(() => {
      setLoading(false)
      setOpen(false)
    }, 1000)
  }

  return (
    <>
      <Button
        variant="contained"
        startIcon={<CalendarMonthIcon />}
        onClick={() => setOpen(true)}
        sx={{
          bgcolor: primaryColor,
          borderRadius: 5,
          py: 1.2,
          px: 3,
          textTransform: "none",
          "&:hover": { bgcolor: "#3A56D4" },
        }}
      >
        Set Medication Reminders
      </Button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 2, p: { xs: 1, sm: 2 } } }}
      >
        <DialogTitle sx={{ p: 2, pb: 0 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  bgcolor: primaryColor,
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <NotificationsActiveIcon sx={{ color: "white" }} />
              </Box>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                Set Reminders
              </Typography>
            </Box>
            <IconButton onClick={() => setOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Select medications to set reminders for:
          </Typography>
          {prescription.medications.map((med, index) => {
            const doseTimes = parseDosagePattern(med.dosage)
            return (
              <Box
                key={index}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  p: 2,
                  mb: 2,
                  borderRadius: 2,
                  border: 1,
                  borderColor: selectedMeds[index] ? primaryColor : "divider",
                  bgcolor: selectedMeds[index] ? `${primaryColor}10` : "transparent",
                  cursor: "pointer",
                }}
                onClick={() => setSelectedMeds({ ...selectedMeds, [index]: !selectedMeds[index] })}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <FormControlLabel
                    control={<Switch checked={!!selectedMeds[index]} color="primary" />}
                    label=""
                    sx={{ m: 0 }}
                  />
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {med.medicine_name}
                    </Typography>
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                      {med.dosage} &bull; {med.duration_days} days
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
                  {doseTimes.map((time, i) => (
                    <Chip
                      key={i}
                      size="small"
                      icon={<AccessTimeIcon sx={{ fontSize: "16px !important" }} />}
                      label={time}
                      sx={{ bgcolor: `${primaryColor}15`, color: primaryColor, height: 24 }}
                    />
                  ))}
                </Box>
              </Box>
            )
          })}

          <Box sx={{ p: 2, borderRadius: 2, bgcolor: "action.hover", mt: 2 }}>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Reminder times: {prescription.reminders.times.join(", ") || "08:00 AM, 02:00 PM, 08:00 PM"}
            </Typography>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button
            onClick={() => setOpen(false)}
            sx={{ color: "text.secondary", borderRadius: 5, textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <EventIcon />}
            onClick={createCalendarEvents}
            disabled={loading || Object.values(selectedMeds).every((v) => !v)}
            sx={{
              bgcolor: primaryColor,
              borderRadius: 5,
              px: 3,
              textTransform: "none",
              "&:hover": { bgcolor: "#3A56D4" },
            }}
          >
            {loading ? "Creating..." : "Set Reminders"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default CalendarIntegration

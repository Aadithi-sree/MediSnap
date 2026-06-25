import AccessTimeIcon from "@mui/icons-material/AccessTime"
import ArrowBackIosNewOutlinedIcon from "@mui/icons-material/ArrowBackIosNewOutlined"
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined"
import CloseIcon from "@mui/icons-material/Close"
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline"
import LocalHospitalOutlinedIcon from "@mui/icons-material/LocalHospitalOutlined"
import MedicationOutlinedIcon from "@mui/icons-material/MedicationOutlined"
import NoteOutlinedIcon from "@mui/icons-material/NoteOutlined"
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined"
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined"
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf"
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined"
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined"
import {
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Paper,
  Skeleton,
  Typography,
  useTheme,
} from "@mui/material"
import React, { useEffect, useState } from "react"
import { useLocation, useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import api from "@/api/client"
import { useMedicationStore } from "@/store/medicationStore"
import { useUploadStore } from "@/store/uploadStore"
import type { Medication, Prescription } from "@/types"
import CalendarIntegration from "./CalendarIntegration"
import InteractionsChecker from "./InteractionsChecker"
import MedicationCheckoff from "./MedicationCheckoff"

const Details = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { currentPrescription, getPrescription, deletePrescription, loading } = useUploadStore()
  const { checkInteractions, interactions } = useMedicationStore()
  const [prescription, setPrescription] = useState<Prescription | null>(currentPrescription)
  const [loadingData, setLoadingData] = useState(true)
  const [openMedicationDialog, setOpenMedicationDialog] = useState(false)
  const [selectedMedication, setSelectedMedication] = useState<Medication | null>(null)

  useEffect(() => {
    const idFromState = location.state?.prescriptionId
    const idFromUrl = searchParams.get("id")
    const prescriptionId = idFromState || (idFromUrl ? Number(idFromUrl) : null)
    if (prescriptionId) {
      getPrescription(prescriptionId)
        .then((p) => {
          setPrescription(p)
          setLoadingData(false)
        })
        .catch(() => {
          toast.error("Failed to load prescription")
          setLoadingData(false)
        })
    } else if (currentPrescription) {
      setPrescription(currentPrescription)
      setLoadingData(false)
    } else {
      setLoadingData(false)
    }
  }, [location.state, searchParams])

  useEffect(() => {
    if (prescription?.medications && prescription.medications.length > 1) {
      checkInteractions(prescription.medications)
    }
  }, [prescription?.medications])

  const handleGoBack = () => navigate(-1)

  const handleDeletePrescription = async () => {
    if (!prescription) return
    try {
      await deletePrescription(prescription.id)
      toast.success("Prescription deleted")
      navigate("/upload")
    } catch (e: any) {
      toast.error(e.message || "Failed to delete prescription")
    }
  }

  const theme = useTheme()
  const primaryColor = "#4361EE"

  if (loadingData || loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Skeleton variant="rectangular" height={200} sx={{ mb: 2, borderRadius: 2 }} />
        <Skeleton variant="rectangular" height={150} sx={{ mb: 2, borderRadius: 2 }} />
        <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
      </Container>
    )
  }

  if (!prescription) {
    return (
      <Container maxWidth="sm" sx={{ py: 5 }}>
        <Paper sx={{ p: 4, borderRadius: 2, textAlign: "center" }}>
          <Typography variant="h5" sx={{ color: "error.main" }}>
            No Data Available
          </Typography>
          <Button onClick={() => navigate("/upload")} sx={{ mt: 2 }}>
            Go to Upload
          </Button>
        </Paper>
      </Container>
    )
  }

  return (
    <Container maxWidth="md" sx={{ py: { xs: 2, sm: 4 }, minHeight: "100vh" }}>
      <Box sx={{ display: "flex", alignItems: "center", mb: 3, pb: 1, borderBottom: 1, borderColor: "divider" }}>
        <IconButton onClick={handleGoBack} sx={{ mr: 1, color: "text.secondary" }}>
          <ArrowBackIosNewOutlinedIcon />
        </IconButton>
        <Typography variant="h5" sx={{ fontWeight: 500, flex: 1 }}>
          Prescription Details
        </Typography>
        <IconButton onClick={handleDeletePrescription} sx={{ color: "error.main" }}>
          <DeleteOutlineIcon />
        </IconButton>
        <Button
          variant="outlined"
          size="small"
          startIcon={<PictureAsPdfIcon />}
          onClick={() => window.open(api.exportPdf(prescription.id), "_blank")}
          sx={{ ml: 1, textTransform: "none" }}
        >
          PDF
        </Button>
      </Box>

      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3, borderRadius: 2, border: 1, borderColor: "divider" }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 2, gap: 1 }}>
          <PersonOutlineOutlinedIcon sx={{ color: primaryColor }} />
          <Typography variant="h6" sx={{ fontWeight: 500, color: primaryColor }}>
            Patient Information
          </Typography>
        </Box>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Patient Name
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 500, mb: 1.5 }}>
              {prescription.patient_name}
            </Typography>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Age
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 500, mb: 1.5 }}>
              {prescription.age}
            </Typography>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Gender
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 500, mb: 1.5 }}>
              {prescription.gender}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Doctor
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 500, mb: 1.5 }}>
              {prescription.doctor_name}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              Date
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CalendarTodayOutlinedIcon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {prescription.prescription_date}
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3, borderRadius: 2, border: 1, borderColor: "divider" }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <LocalHospitalOutlinedIcon sx={{ color: primaryColor }} />
            <Typography variant="h6" sx={{ fontWeight: 500, color: primaryColor }}>
              {prescription.diagnosis}
            </Typography>
          </Box>
          <Button variant="contained" size="small" sx={{ borderRadius: 5, textTransform: "none", boxShadow: "none" }}>
            Learn More
          </Button>
        </Box>
        <Typography variant="body1" sx={{ mb: 2 }}>
          {prescription.disease_info.summary}
        </Typography>
        {prescription.disease_info.precautions.length > 0 && (
          <Box sx={{ mt: 2, p: 2, borderRadius: 2, bgcolor: "warning.light", border: 1, borderColor: "warning.main" }}>
            <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
              <WarningAmberOutlinedIcon sx={{ color: "warning.dark", mt: 0.5 }} />
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: "warning.dark", mb: 1 }}>
                  Important Precautions
                </Typography>
                <Box component="ul" sx={{ m: 0, pl: 2 }}>
                  {prescription.disease_info.precautions.map((p, i) => (
                    <Typography component="li" variant="body2" key={i} sx={{ mb: 0.5, color: "warning.dark" }}>
                      {p}
                    </Typography>
                  ))}
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      </Paper>

      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 2, gap: 1 }}>
          <MedicationOutlinedIcon sx={{ color: primaryColor }} />
          <Typography variant="h6" sx={{ fontWeight: 500, color: primaryColor }}>
            Medications
          </Typography>
        </Box>
        {prescription.medications.map((medication) => (
          <Paper
            key={medication.id}
            sx={{ p: 2, mb: 2, borderRadius: 2, border: 1, borderColor: "divider", cursor: "pointer" }}
            onClick={() => {
              setSelectedMedication(medication)
              setOpenMedicationDialog(true)
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <Box
                sx={{
                  bgcolor: primaryColor,
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  mr: 2,
                }}
              >
                <MedicationOutlinedIcon sx={{ color: "white" }} />
              </Box>
              <Box sx={{ flexGrow: 1 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, fontSize: { xs: "1rem", sm: "1.1rem" } }}>
                    {medication.medicine_name}
                  </Typography>
                  <Button variant="outlined" size="small" sx={{ borderRadius: 5, textTransform: "none", minWidth: 80 }}>
                    Buy Now
                  </Button>
                </Box>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {medication.dosage} &bull; {medication.duration_days} days
                </Typography>
              </Box>
            </Box>
          </Paper>
        ))}
      </Box>

      {prescription.medications.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <MedicationCheckoff medications={prescription.medications} prescriptionId={prescription.id} />
        </Box>
      )}

      {interactions.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <InteractionsChecker medications={prescription.medications} />
        </Box>
      )}

      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3, borderRadius: 2, border: 1, borderColor: "divider" }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <NotificationsNoneOutlinedIcon sx={{ color: primaryColor }} />
            <Typography variant="h6" sx={{ fontWeight: 500, color: primaryColor }}>
              Reminders
            </Typography>
          </Box>
          <Chip
            icon={<NotificationsNoneOutlinedIcon sx={{ fontSize: "16px !important" }} />}
            label={`${prescription.reminders.times.length} Reminder${prescription.reminders.times.length !== 1 ? "s" : ""}`}
            size="small"
            sx={{ bgcolor: `${primaryColor}15`, color: primaryColor }}
          />
        </Box>
        {prescription.reminders.enabled && (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 2 }}>
            {prescription.reminders.times.map((time, index) => (
              <Chip
                key={index}
                icon={<AccessTimeIcon sx={{ fontSize: "16px !important" }} />}
                label={time}
                sx={{ bgcolor: `${primaryColor}15`, color: primaryColor }}
              />
            ))}
          </Box>
        )}
        <CalendarIntegration prescription={prescription} />
      </Paper>

      {prescription.additional_notes && (
        <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3, borderRadius: 2, border: 1, borderColor: "divider" }}>
          <Box sx={{ display: "flex", alignItems: "center", mb: 2, gap: 1 }}>
            <NoteOutlinedIcon sx={{ color: primaryColor }} />
            <Typography variant="h6" sx={{ fontWeight: 500, color: primaryColor }}>
              Additional Notes
            </Typography>
          </Box>
          <Typography variant="body1">{prescription.additional_notes}</Typography>
        </Paper>
      )}

      <Dialog
        open={openMedicationDialog}
        onClose={() => setOpenMedicationDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 2, p: { xs: 1, sm: 2 } } }}
      >
        {selectedMedication && (
          <>
            <DialogTitle sx={{ p: 2, pb: 0 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Box
                    sx={{
                      bgcolor: primaryColor,
                      width: 56,
                      height: 56,
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <MedicationOutlinedIcon sx={{ color: "white", fontSize: 28 }} />
                  </Box>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 600 }}>
                      {selectedMedication.medicine_name}
                    </Typography>
                  </Box>
                </Box>
                <IconButton onClick={() => setOpenMedicationDialog(false)}>
                  <CloseIcon />
                </IconButton>
              </Box>
              <Divider sx={{ my: 2 }} />
            </DialogTitle>
            <DialogContent sx={{ p: 2, pt: 0 }}>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
                    Dosage
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 500 }}>
                    {selectedMedication.dosage}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
                    Duration
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 500 }}>
                    {selectedMedication.duration_days} days &bull; {selectedMedication.total_doses} doses
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
                    Purpose
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 500 }}>
                    {selectedMedication.purpose}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
                    Notes
                  </Typography>
                  <Typography variant="body1">{selectedMedication.notes}</Typography>
                </Grid>
                {selectedMedication.side_effects?.length > 0 && (
                  <Grid size={{ xs: 12 }}>
                    <Box sx={{ p: 2, borderRadius: 2, bgcolor: "error.light", border: 1, borderColor: "error.main" }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: "error.dark", mb: 1 }}>
                        Possible Side Effects
                      </Typography>
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                        {selectedMedication.side_effects.map((effect, idx) => (
                          <Chip
                            key={idx}
                            size="small"
                            label={effect}
                            sx={{ bgcolor: "background.paper", border: 1, borderColor: "error.main", color: "error.dark" }}
                          />
                        ))}
                      </Box>
                    </Box>
                  </Grid>
                )}
              </Grid>
              <Button
                variant="contained"
                fullWidth
                startIcon={<ShoppingCartOutlinedIcon />}
                sx={{ mt: 2, borderRadius: 5, textTransform: "none" }}
              >
                Buy Now
              </Button>
            </DialogContent>
          </>
        )}
      </Dialog>
    </Container>
  )
}

export default Details

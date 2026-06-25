import AccountCircleIcon from "@mui/icons-material/AccountCircle"
import ArrowForwardIosOutlinedIcon from "@mui/icons-material/ArrowForwardIosOutlined"
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth"
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined"
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined"
import MedicalServicesOutlinedIcon from "@mui/icons-material/MedicalServicesOutlined"
import MonitorHeartIcon from "@mui/icons-material/MonitorHeart"
import PeopleIcon from "@mui/icons-material/People"
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined"
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  CssBaseline,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Skeleton,
  Typography,
} from "@mui/material"
import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { useAuthStore } from "@/store/authStore"
import { useHealthStore } from "@/store/healthStore"
import { useMedicationStore } from "@/store/medicationStore"
import { useUploadStore } from "@/store/uploadStore"
import FamilyMembers from "./FamilyMembers"
import HealthMetrics from "./HealthMetrics"
import InteractionsChecker from "./InteractionsChecker"

const UploadPage = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [activeTab, setActiveTab] = useState<"upload" | "health" | "family">("upload")
  const { logout } = useAuthStore()
  const { uploads, uploadPrescription, fetchUploads, loading } = useUploadStore()
  const { fetchMedications, medications, fetchAdherence, adherence } = useMedicationStore()
  const { fetchMetrics } = useHealthStore()
  const navigate = useNavigate()

  useEffect(() => {
    fetchUploads()
    fetchMedications()
    fetchAdherence()
    fetchMetrics()
  }, [])

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.[0]) setSelectedFile(event.target.files[0])
  }

  const handleProcessImage = async () => {
    if (!selectedFile) return
    try {
      const prescription = await uploadPrescription(selectedFile)
      navigate(`/processed-data?id=${prescription.id}`, { state: { prescriptionId: prescription.id } })
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  const handleLogout = () => {
    logout()
    navigate("/")
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "Unknown"
    return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  }

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 2, sm: 3 }, minHeight: "100vh" }}>
      <CssBaseline />

      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 500, color: "primary.main" }}>
          MediSnap
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <IconButton onClick={() => navigate("/profile")} size="small" sx={{ color: "text.secondary" }}>
            <AccountCircleIcon />
          </IconButton>
          <IconButton onClick={handleLogout} size="small" sx={{ color: "text.secondary" }}>
            <LogoutOutlinedIcon />
          </IconButton>
        </Box>
      </Box>

      <Box sx={{ display: "flex", gap: 1, mb: 3 }}>
        <Chip
          label="Prescriptions"
          icon={<MedicalServicesOutlinedIcon />}
          onClick={() => setActiveTab("upload")}
          color={activeTab === "upload" ? "primary" : "default"}
          variant={activeTab === "upload" ? "filled" : "outlined"}
        />
        <Chip
          label="Health"
          icon={<MonitorHeartIcon />}
          onClick={() => setActiveTab("health")}
          color={activeTab === "health" ? "primary" : "default"}
          variant={activeTab === "health" ? "filled" : "outlined"}
        />
        <Chip
          label="Family"
          icon={<PeopleIcon />}
          onClick={() => setActiveTab("family")}
          color={activeTab === "family" ? "primary" : "default"}
          variant={activeTab === "family" ? "filled" : "outlined"}
        />
      </Box>

      {activeTab === "upload" && (
        <>
          <Box
            sx={{
              bgcolor: "background.paper",
              p: { xs: 2, sm: 3 },
              mb: 3,
              borderRadius: 2,
              border: 1,
              borderColor: "divider",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", mb: 2, gap: 1 }}>
              <MedicalServicesOutlinedIcon sx={{ color: "primary.main" }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 500, color: "primary.main" }}>
                Upload Prescription
              </Typography>
            </Box>

            <Button
              variant="outlined"
              fullWidth
              startIcon={<UploadFileOutlinedIcon />}
              component="label"
              sx={{ mt: 1, mb: 2, py: 1.5, borderStyle: "dashed", textTransform: "none" }}
            >
              {selectedFile ? selectedFile.name : "Select image file"}
              <input type="file" accept="image/*" onChange={handleFileChange} hidden />
            </Button>

            <Button
              variant="contained"
              fullWidth
              disabled={!selectedFile || loading}
              onClick={handleProcessImage}
              sx={{ py: 1.5, textTransform: "none" }}
            >
              {loading ? <CircularProgress size={20} color="inherit" /> : "Analyze Prescription"}
            </Button>
          </Box>

          {adherence && (
            <Box sx={{ bgcolor: "background.paper", p: 2, mb: 3, borderRadius: 2, border: 1, borderColor: "divider" }}>
              <Typography variant="subtitle2" sx={{ mb: 1, color: "text.secondary" }}>
                Adherence (Last 7 days)
              </Typography>
              <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                <Box sx={{ textAlign: "center", flex: 1 }}>
                  <Typography
                    variant="h4"
                    sx={{ color: adherence.adherence_rate >= 80 ? "success.main" : "warning.main" }}
                  >
                    {adherence.adherence_rate}%
                  </Typography>
                  <Typography variant="caption" sx={{ color: "text.secondary" }}>
                    Rate
                  </Typography>
                </Box>
                <Box sx={{ textAlign: "center", flex: 1 }}>
                  <Typography variant="h5">{adherence.taken}</Typography>
                  <Typography variant="caption" sx={{ color: "text.secondary" }}>
                    Taken
                  </Typography>
                </Box>
                <Box sx={{ textAlign: "center", flex: 1 }}>
                  <Typography variant="h5" sx={{ color: "error.main" }}>
                    {adherence.missed}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "text.secondary" }}>
                    Missed
                  </Typography>
                </Box>
                <Box sx={{ textAlign: "center", flex: 1 }}>
                  <Typography variant="h5">{adherence.total}</Typography>
                  <Typography variant="caption" sx={{ color: "text.secondary" }}>
                    Total
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}

          {medications.length > 1 && <InteractionsChecker medications={medications} />}

          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 500, color: "text.primary" }}>
              Prescription History
            </Typography>
            <HistoryOutlinedIcon sx={{ color: "text.secondary" }} />
          </Box>

          <List sx={{ bgcolor: "background.paper", borderRadius: 2, border: 1, borderColor: "divider" }}>
            {uploads.length === 0 ? (
              <ListItem sx={{ py: 3 }}>
                <ListItemText
                  primary={
                    <Typography variant="body1" align="center" color="text.secondary">
                      No prescriptions yet
                    </Typography>
                  }
                />
              </ListItem>
            ) : (
              uploads.map((item, index) => (
                <React.Fragment key={item.id}>
                  <ListItem
                    sx={{ cursor: "pointer" }}
                    onClick={() =>
                      item.prescription_id &&
                      navigate(`/processed-data?id=${item.prescription_id}`, {
                        state: { prescriptionId: item.prescription_id },
                      })
                    }
                  >
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                      <Box sx={{ flex: 1 }}>
                        <ListItemText
                          primary={
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {item.diagnosis || "Unknown Diagnosis"}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="caption" sx={{ color: "text.secondary" }}>
                              {formatDate(item.created_at)}
                            </Typography>
                          }
                        />
                      </Box>
                      <Box>
                        <IconButton edge="end" size="small">
                          <ArrowForwardIosOutlinedIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Box>
                    </Box>
                  </ListItem>
                  {index < uploads.length - 1 && <Divider sx={{ mx: 2 }} />}
                </React.Fragment>
              ))
            )}
          </List>
        </>
      )}

      {activeTab === "health" && <HealthMetrics />}
      {activeTab === "family" && <FamilyMembers />}
    </Container>
  )
}

export default UploadPage

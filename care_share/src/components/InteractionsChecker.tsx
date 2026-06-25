import ErrorIcon from "@mui/icons-material/Error"
import InfoIcon from "@mui/icons-material/Info"
import WarningAmberIcon from "@mui/icons-material/WarningAmber"
import { Box, Chip, Paper, Typography } from "@mui/material"
import React, { useEffect } from "react"
import { useMedicationStore } from "@/store/medicationStore"
import type { Medication } from "@/types"

interface Props {
  medications: Medication[]
}

const severityConfig = {
  severe: { color: "error" as const, icon: <ErrorIcon /> },
  moderate: { color: "warning" as const, icon: <WarningAmberIcon /> },
  mild: { color: "info" as const, icon: <InfoIcon /> },
}

const InteractionsChecker = ({ medications }: Props) => {
  const { interactions, checkInteractions, clearError } = useMedicationStore()

  useEffect(() => {
    if (medications.length > 1) {
      checkInteractions(medications)
    }
    return () => clearError()
  }, [])

  if (interactions.length === 0) return null

  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3, borderRadius: 2, border: 1, borderColor: "divider" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
        <WarningAmberIcon sx={{ color: "warning.main" }} />
        <Typography variant="h6" sx={{ fontWeight: 500, color: "warning.main" }}>
          Drug Interactions
        </Typography>
      </Box>
      {interactions.map((interaction, index) => {
        const config = severityConfig[interaction.severity] || severityConfig.mild
        return (
          <Box
            key={index}
            sx={{
              p: 2,
              mb: 1.5,
              borderRadius: 2,
              bgcolor: `${config.color}.light`,
              border: 1,
              borderColor: `${config.color}.main`,
              opacity: 0.9,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              {config.icon}
              <Chip label={interaction.severity.toUpperCase()} size="small" color={config.color} />
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {interaction.drug_a} + {interaction.drug_b}
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ mb: 0.5 }}>
              {interaction.description}
            </Typography>
            <Typography variant="body2" sx={{ fontStyle: "italic" }}>
              Recommendation: {interaction.recommendation}
            </Typography>
          </Box>
        )
      })}
    </Paper>
  )
}

export default InteractionsChecker

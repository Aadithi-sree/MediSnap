import AddIcon from "@mui/icons-material/Add"
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline"
import FavoriteIcon from "@mui/icons-material/Favorite"
import MonitorHeartIcon from "@mui/icons-material/MonitorHeart"
import SpeedIcon from "@mui/icons-material/Speed"
import {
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
import type { ReactElement } from "react"
import React, { useEffect, useState } from "react"
import { toast } from "sonner"
import { useHealthStore } from "@/store/healthStore"
import type { MetricType } from "@/types"

const metricConfig: Record<MetricType, { label: string; unit: string; icon: ReactElement; min: number; max: number }> =
  {
    blood_pressure: { label: "Blood Pressure", unit: "mmHg", icon: <FavoriteIcon />, min: 60, max: 200 },
    blood_sugar: { label: "Blood Sugar", unit: "mg/dL", icon: <SpeedIcon />, min: 50, max: 400 },
    heart_rate: { label: "Heart Rate", unit: "bpm", icon: <MonitorHeartIcon />, min: 30, max: 220 },
    weight: { label: "Weight", unit: "kg", icon: <MonitorHeartIcon />, min: 20, max: 300 },
    temperature: { label: "Temperature", unit: "°F", icon: <MonitorHeartIcon />, min: 95, max: 108 },
    oxygen: { label: "Oxygen Saturation", unit: "%", icon: <MonitorHeartIcon />, min: 70, max: 100 },
  }

const HealthMetrics = () => {
  const { metrics, fetchMetrics, createMetric, deleteMetric } = useHealthStore()
  const [metricType, setMetricType] = useState<MetricType>("blood_pressure")
  const [value, setValue] = useState("")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    fetchMetrics()
  }, [])

  const handleAdd = async () => {
    if (!value) return
    try {
      const config = metricConfig[metricType]
      await createMetric({
        metric_type: metricType,
        value: parseFloat(value),
        unit: config.unit,
        notes,
        measured_at: new Date().toISOString(),
      })
      setValue("")
      setNotes("")
      toast.success("Metric added!")
      fetchMetrics()
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  const getMetricColor = (type: MetricType, val: number) => {
    const config = metricConfig[type]
    if (!config) return "default"
    const range = config.max - config.min
    const pct = (val - config.min) / range
    if (pct < 0.2 || pct > 0.8) return "error"
    if (pct < 0.35 || pct > 0.65) return "warning"
    return "success"
  }

  return (
    <Box>
      <Paper sx={{ p: { xs: 2, sm: 3 }, mb: 3, borderRadius: 2, border: 1, borderColor: "divider" }}>
        <Typography variant="h6" sx={{ fontWeight: 500, mb: 2 }}>
          Add Health Metric
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Type</InputLabel>
              <Select value={metricType} label="Type" onChange={(e) => setMetricType(e.target.value as MetricType)}>
                {Object.entries(metricConfig).map(([key, config]) => (
                  <MenuItem key={key} value={key}>
                    {config.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label={`Value (${metricConfig[metricType].unit})`}
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              size="small"
              label="Notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd} disabled={!value}>
              Add Metric
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        {metrics.map((metric) => {
          const config = metricConfig[metric.metric_type as MetricType]
          const color = getMetricColor(metric.metric_type as MetricType, metric.value)
          return (
            <Card key={metric.id} sx={{ borderRadius: 2 }}>
              <CardContent
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  py: 1.5,
                  "&:last-child": { pb: 1.5 },
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Chip
                    icon={config?.icon || <MonitorHeartIcon />}
                    label={config?.label || metric.metric_type}
                    size="small"
                    color={color}
                    variant="outlined"
                  />
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                      {metric.value} {metric.unit}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "text.secondary" }}>
                      {new Date(metric.measured_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Typography>
                  </Box>
                </Box>
                <IconButton
                  size="small"
                  onClick={() => {
                    deleteMetric(metric.id)
                    fetchMetrics()
                  }}
                  sx={{ color: "error.main" }}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </CardContent>
            </Card>
          )
        })}
        {metrics.length === 0 && (
          <Typography variant="body2" sx={{ color: "text.secondary", textAlign: "center", py: 2 }}>
            No health metrics recorded yet.
          </Typography>
        )}
      </Box>
    </Box>
  )
}

export default HealthMetrics

export interface User {
  id: number
  email: string
  display_name: string | null
  avatar_url: string | null
  blood_group: string | null
  age: number | null
  sex: string | null
  height: string | null
  weight: number | null
  phone: string | null
  created_at: string | null
}

export interface DiseaseInfo {
  summary: string
  precautions: string[]
}

export interface Medication {
  id: number
  prescription_id: number
  medicine_name: string
  dosage: string
  duration_days: number
  total_doses: number
  purpose: string
  notes: string
  side_effects: string[]
  diagnosis?: string
}

export interface Reminders {
  enabled: boolean
  times: string[]
}

export interface Prescription {
  id: number
  upload_id: number
  user_id: number
  patient_name: string
  age: number | null
  gender: string
  prescription_date: string | null
  doctor_name: string
  diagnosis: string
  disease_info: DiseaseInfo
  medications: Medication[]
  reminders: Reminders
  additional_notes: string
  created_at: string | null
}

export interface Upload {
  id: number
  user_id: number
  file_name: string
  image_path: string | null
  diagnosis?: string
  prescription_id?: number
  created_at: string | null
}

export interface MedicationLog {
  id: number
  medication_id: number
  user_id: number
  scheduled_time: string
  taken_at: string | null
  status: "pending" | "taken" | "missed" | "skipped"
  notes: string
}

export interface HealthMetric {
  id: number
  user_id: number
  metric_type: string
  value: number
  unit: string
  notes: string
  measured_at: string
}

export interface FamilyMember {
  id: number
  user_id: number
  name: string
  relation: string
  age: number | null
  blood_group: string
  avatar_url: string | null
}

export interface DrugInteraction {
  drug_a: string
  drug_b: string
  severity: "mild" | "moderate" | "severe"
  description: string
  recommendation: string
}

export interface AdherenceData {
  days: number
  total: number
  taken: number
  missed: number
  skipped: number
  adherence_rate: number
}

export interface Stats {
  total_prescriptions: number
  total_medications: number
  total_uploads: number
  active_medications: number
}

export type MetricType = "blood_pressure" | "blood_sugar" | "heart_rate" | "weight" | "temperature" | "oxygen"

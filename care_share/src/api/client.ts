const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api"

class ApiClient {
  private token: string | null = null

  constructor() {
    this.token = localStorage.getItem("medisnap_token")
  }

  setToken(token: string | null) {
    this.token = token
    if (token) {
      localStorage.setItem("medisnap_token", token)
    } else {
      localStorage.removeItem("medisnap_token")
    }
  }

  getToken() {
    return this.token
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string>),
    }

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`
    }

    if (!(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json"
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: "Request failed" }))
      throw new Error(error.error || `HTTP ${response.status}`)
    }

    return response.json()
  }

  // Auth
  signup(email: string, password: string, displayName?: string) {
    return this.request<{ token: string; user: import("@/types").User }>("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, display_name: displayName }),
    })
  }

  login(email: string, password: string) {
    return this.request<{ token: string; user: import("@/types").User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    })
  }

  googleAuth(email: string, displayName?: string, avatarUrl?: string) {
    return this.request<{ token: string; user: import("@/types").User }>("/auth/google", {
      method: "POST",
      body: JSON.stringify({ email, display_name: displayName, avatar_url: avatarUrl }),
    })
  }

  getMe() {
    return this.request<{ user: import("@/types").User }>("/auth/me")
  }

  // Profile
  updateProfile(data: Partial<import("@/types").User>) {
    return this.request<{ user: import("@/types").User }>("/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    })
  }

  // Uploads
  uploadPrescription(file: File) {
    const formData = new FormData()
    formData.append("file", file)
    return this.request<{ message: string; prescription: import("@/types").Prescription }>("/upload", {
      method: "POST",
      body: formData,
    })
  }

  getUploads() {
    return this.request<{ uploads: import("@/types").Upload[] }>("/uploads")
  }

  getUpload(uploadId: number) {
    return this.request<{ upload: import("@/types").Upload; prescription: import("@/types").Prescription | null }>(
      `/uploads/${uploadId}`,
    )
  }

  // Prescriptions
  getPrescriptions() {
    return this.request<{ prescriptions: import("@/types").Prescription[] }>("/prescriptions")
  }

  getPrescription(id: number) {
    return this.request<{ prescription: import("@/types").Prescription }>(`/prescriptions/${id}`)
  }

  deletePrescription(id: number) {
    return this.request<{ message: string }>(`/prescriptions/${id}`, { method: "DELETE" })
  }

  updateReminders(id: number, times: string[]) {
    return this.request<{ prescription: import("@/types").Prescription }>(`/prescriptions/${id}/reminders`, {
      method: "PUT",
      body: JSON.stringify({ times }),
    })
  }

  exportPdf(id: number) {
    return `${API_BASE}/export/${id}/pdf?token=${this.token}`
  }

  // Medications
  getMedications() {
    return this.request<{ medications: import("@/types").Medication[] }>("/medications")
  }

  logMedication(medicationId: number, status: string, scheduledTime?: string) {
    return this.request<{ log: import("@/types").MedicationLog }>(`/medications/${medicationId}/log`, {
      method: "POST",
      body: JSON.stringify({ status, scheduled_time: scheduledTime }),
    })
  }

  getMedicationLogs(params?: { medication_id?: number; from?: string; to?: string }) {
    const search = new URLSearchParams()
    if (params?.medication_id) search.set("medication_id", String(params.medication_id))
    if (params?.from) search.set("from", params.from)
    if (params?.to) search.set("to", params.to)
    return this.request<{ logs: import("@/types").MedicationLog[] }>(`/medications/logs?${search.toString()}`)
  }

  getAdherence(days = 7) {
    return this.request<import("@/types").AdherenceData>(`/medications/adherence?days=${days}`)
  }

  // Health Metrics
  getHealthMetrics() {
    return this.request<{ metrics: import("@/types").HealthMetric[] }>("/health-metrics")
  }

  createHealthMetric(data: Partial<import("@/types").HealthMetric>) {
    return this.request<{ metric: import("@/types").HealthMetric }>("/health-metrics", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  deleteHealthMetric(id: number) {
    return this.request<{ message: string }>(`/health-metrics/${id}`, { method: "DELETE" })
  }

  // Family
  getFamilyMembers() {
    return this.request<{ family_members: import("@/types").FamilyMember[] }>("/family")
  }

  addFamilyMember(data: Partial<import("@/types").FamilyMember>) {
    return this.request<{ family_member: import("@/types").FamilyMember }>("/family", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  deleteFamilyMember(id: number) {
    return this.request<{ message: string }>(`/family/${id}`, { method: "DELETE" })
  }

  // Drug Interactions
  checkInteractions(medications: { medicine_name: string }[]) {
    return this.request<{ interactions: import("@/types").DrugInteraction[] }>("/interactions/check", {
      method: "POST",
      body: JSON.stringify({ medications }),
    })
  }

  // Stats
  getStats() {
    return this.request<import("@/types").Stats>("/stats")
  }

  // Search
  searchMedications(query: string) {
    return this.request<{ medications: import("@/types").Medication[] }>(
      `/search/medications?q=${encodeURIComponent(query)}`,
    )
  }
}

export const api = new ApiClient()
export default api

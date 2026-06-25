import { create } from "zustand"
import api from "@/api/client"
import type { AdherenceData, DrugInteraction, Medication, MedicationLog } from "@/types"

interface MedicationState {
  medications: Medication[]
  logs: MedicationLog[]
  adherence: AdherenceData | null
  interactions: DrugInteraction[]
  loading: boolean
  error: string | null
  fetchMedications: () => Promise<void>
  logMedication: (medicationId: number, status: string, scheduledTime?: string) => Promise<void>
  fetchLogs: (params?: { medication_id?: number; from?: string; to?: string }) => Promise<void>
  fetchAdherence: (days?: number) => Promise<void>
  checkInteractions: (medications: { medicine_name: string }[]) => Promise<void>
  clearError: () => void
}

export const useMedicationStore = create<MedicationState>((set) => ({
  medications: [],
  logs: [],
  adherence: null,
  interactions: [],
  loading: false,
  error: null,

  fetchMedications: async () => {
    try {
      const { medications } = await api.getMedications()
      set({ medications })
    } catch (e: any) {
      set({ error: e.message })
    }
  },

  logMedication: async (medicationId, status, scheduledTime) => {
    try {
      await api.logMedication(medicationId, status, scheduledTime)
    } catch (e: any) {
      set({ error: e.message })
    }
  },

  fetchLogs: async (params) => {
    try {
      const { logs } = await api.getMedicationLogs(params)
      set({ logs })
    } catch (e: any) {
      set({ error: e.message })
    }
  },

  fetchAdherence: async (days = 7) => {
    try {
      const adherence = await api.getAdherence(days)
      set({ adherence })
    } catch (e: any) {
      set({ error: e.message })
    }
  },

  checkInteractions: async (medications) => {
    set({ loading: true })
    try {
      const { interactions } = await api.checkInteractions(medications)
      set({ interactions, loading: false })
    } catch (e: any) {
      set({ loading: false, error: e.message })
    }
  },

  clearError: () => set({ error: null }),
}))

import { create } from "zustand"
import api from "@/api/client"
import type { Prescription, Upload } from "@/types"

interface UploadState {
  uploads: Upload[]
  prescriptions: Prescription[]
  currentPrescription: Prescription | null
  loading: boolean
  error: string | null
  fetchUploads: () => Promise<void>
  fetchPrescriptions: () => Promise<void>
  uploadPrescription: (file: File) => Promise<Prescription>
  getPrescription: (id: number) => Promise<Prescription>
  deletePrescription: (id: number) => Promise<void>
  updateReminders: (id: number, times: string[]) => Promise<void>
  setCurrentPrescription: (p: Prescription | null) => void
  clearError: () => void
}

export const useUploadStore = create<UploadState>()((set, _get) => ({
  uploads: [],
  prescriptions: [],
  currentPrescription: null,
  loading: false,
  error: null,

  fetchUploads: async () => {
    try {
      const { uploads } = await api.getUploads()
      set({ uploads })
    } catch (e: any) {
      set({ error: e.message })
    }
  },

  fetchPrescriptions: async () => {
    try {
      const { prescriptions } = await api.getPrescriptions()
      set({ prescriptions })
    } catch (e: any) {
      set({ error: e.message })
    }
  },

  uploadPrescription: async (file) => {
    set({ loading: true, error: null })
    try {
      const { prescription } = await api.uploadPrescription(file)
      set({ loading: false, currentPrescription: prescription })
      _get().fetchUploads()
      _get().fetchPrescriptions()
      return prescription
    } catch (e: any) {
      set({ loading: false, error: e.message })
      throw e
    }
  },

  getPrescription: async (id) => {
    set({ loading: true })
    try {
      const { prescription } = await api.getPrescription(id)
      set({ currentPrescription: prescription, loading: false })
      return prescription
    } catch (e: any) {
      set({ loading: false, error: e.message })
      throw e
    }
  },

  deletePrescription: async (id) => {
    try {
      await api.deletePrescription(id)
      set({ currentPrescription: null })
      _get().fetchPrescriptions()
      _get().fetchUploads()
    } catch (e: any) {
      set({ error: e.message })
      throw e
    }
  },

  updateReminders: async (id, times) => {
    try {
      const { prescription } = await api.updateReminders(id, times)
      set({ currentPrescription: prescription })
    } catch (e: any) {
      set({ error: e.message })
    }
  },

  setCurrentPrescription: (p) => set({ currentPrescription: p }),
  clearError: () => set({ error: null }),
}))

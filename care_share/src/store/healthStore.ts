import { create } from "zustand"
import api from "@/api/client"
import type { FamilyMember, HealthMetric } from "@/types"

interface HealthState {
  metrics: HealthMetric[]
  familyMembers: FamilyMember[]
  loading: boolean
  error: string | null
  fetchMetrics: () => Promise<void>
  createMetric: (data: Partial<HealthMetric>) => Promise<void>
  deleteMetric: (id: number) => Promise<void>
  fetchFamily: () => Promise<void>
  addFamilyMember: (data: Partial<FamilyMember>) => Promise<void>
  deleteFamilyMember: (id: number) => Promise<void>
  clearError: () => void
}

export const useHealthStore = create<HealthState>((set) => ({
  metrics: [],
  familyMembers: [],
  loading: false,
  error: null,

  fetchMetrics: async () => {
    try {
      const { metrics } = await api.getHealthMetrics()
      set({ metrics })
    } catch (e: any) {
      set({ error: e.message })
    }
  },

  createMetric: async (data) => {
    set({ loading: true })
    try {
      await api.createHealthMetric(data)
      set({ loading: false })
    } catch (e: any) {
      set({ loading: false, error: e.message })
      throw e
    }
  },

  deleteMetric: async (id) => {
    try {
      await api.deleteHealthMetric(id)
    } catch (e: any) {
      set({ error: e.message })
    }
  },

  fetchFamily: async () => {
    try {
      const { family_members } = await api.getFamilyMembers()
      set({ familyMembers: family_members })
    } catch (e: any) {
      set({ error: e.message })
    }
  },

  addFamilyMember: async (data) => {
    set({ loading: true })
    try {
      await api.addFamilyMember(data)
      set({ loading: false })
    } catch (e: any) {
      set({ loading: false, error: e.message })
      throw e
    }
  },

  deleteFamilyMember: async (id) => {
    try {
      await api.deleteFamilyMember(id)
    } catch (e: any) {
      set({ error: e.message })
    }
  },

  clearError: () => set({ error: null }),
}))

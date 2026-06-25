import { create } from "zustand"

type ThemeMode = "light" | "dark"

interface ThemeState {
  mode: ThemeMode
  toggle: () => void
  setMode: (mode: ThemeMode) => void
}

export const useThemeStore = create<ThemeState>((set) => ({
  mode: (localStorage.getItem("medisnap_theme") as ThemeMode) || "light",
  toggle: () =>
    set((state) => {
      const next = state.mode === "light" ? "dark" : "light"
      localStorage.setItem("medisnap_theme", next)
      return { mode: next }
    }),
  setMode: (mode) => {
    localStorage.setItem("medisnap_theme", mode)
    set({ mode })
  },
}))

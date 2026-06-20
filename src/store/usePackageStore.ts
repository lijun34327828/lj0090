import { create } from 'zustand'
import type { RentalPackage, CalculateResponse } from '@/types'

const DEFAULT_PACKAGES: RentalPackage[] = [
  {
    id: 'pkg-hourly',
    type: 'hourly',
    name: '小时体验套餐',
    basePrice: 5,
    maxDuration: 3,
    tieredPricing: false,
    priceTiers: [],
    discountRules: [
      { id: 'dr-h1', percentage: 90, startTime: '09:00', endTime: '12:00', enabled: true },
    ],
    promoText: '轻松充电，即租即用',
    promoStyle: { fontSize: 14, color: '#00D4FF', bold: false, italic: false },
    order: 0,
  },
  {
    id: 'pkg-daily',
    type: 'daily',
    name: '全天无限租套餐',
    basePrice: 25,
    maxDuration: 24,
    tieredPricing: false,
    priceTiers: [],
    discountRules: [
      { id: 'dr-d1', percentage: 85, startTime: '06:00', endTime: '10:00', enabled: true },
    ],
    promoText: '一天无忧，电量满满',
    promoStyle: { fontSize: 16, color: '#00FF88', bold: true, italic: false },
    order: 1,
  },
  {
    id: 'pkg-weekly',
    type: 'weekly',
    name: '短期周租套餐',
    basePrice: 99,
    maxDuration: 168,
    tieredPricing: false,
    priceTiers: [],
    discountRules: [
      { id: 'dr-w1', percentage: 80, startTime: '00:00', endTime: '23:59', enabled: false },
    ],
    promoText: '一周畅租，超值划算',
    promoStyle: { fontSize: 18, color: '#FF6B35', bold: true, italic: true },
    order: 2,
  },
]

interface PackageStore {
  packages: RentalPackage[]
  durationHours: number
  calcResult: CalculateResponse | null
  isCalculating: boolean
  setPackages: (packages: RentalPackage[]) => void
  updatePackage: (id: string, updates: Partial<RentalPackage>) => void
  addPackage: (pkg: RentalPackage) => void
  removePackage: (id: string) => void
  reorderPackages: (activeId: string, overId: string) => void
  setDurationHours: (hours: number) => void
  setCalcResult: (result: CalculateResponse | null) => void
  setIsCalculating: (v: boolean) => void
  resetToDefaults: () => void
}

export const usePackageStore = create<PackageStore>((set, get) => ({
  packages: DEFAULT_PACKAGES,
  durationHours: 0,
  calcResult: null,
  isCalculating: false,

  setPackages: (packages) => set({ packages }),

  updatePackage: (id, updates) =>
    set((state) => ({
      packages: state.packages.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      ),
    })),

  addPackage: (pkg) =>
    set((state) => ({
      packages: [...state.packages, { ...pkg, order: state.packages.length }],
    })),

  removePackage: (id) =>
    set((state) => ({
      packages: state.packages.filter((p) => p.id !== id).map((p, i) => ({ ...p, order: i })),
    })),

  reorderPackages: (activeId, overId) =>
    set((state) => {
      const oldIndex = state.packages.findIndex((p) => p.id === activeId)
      const newIndex = state.packages.findIndex((p) => p.id === overId)
      if (oldIndex === -1 || newIndex === -1) return state
      const newPackages = [...state.packages]
      const [removed] = newPackages.splice(oldIndex, 1)
      newPackages.splice(newIndex, 0, removed)
      return {
        packages: newPackages.map((p, i) => ({ ...p, order: i })),
      }
    }),

  setDurationHours: (hours) => set({ durationHours: hours }),
  setCalcResult: (result) => set({ calcResult: result }),
  setIsCalculating: (v) => set({ isCalculating: v }),

  resetToDefaults: () =>
    set({
      packages: DEFAULT_PACKAGES,
      durationHours: 0,
      calcResult: null,
    }),
}))

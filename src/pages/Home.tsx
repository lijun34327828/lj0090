import { useCallback } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { RotateCcw, BatteryCharging } from 'lucide-react'
import { usePackageStore } from '@/store/usePackageStore'
import ComponentPanel from '@/components/ComponentPanel'
import SortablePackageList from '@/components/SortablePackageList'
import CalculatorPanel from '@/components/CalculatorPanel'
import type { RentalPackage } from '@/types'

let idCounter = 100

export default function Home() {
  const {
    packages,
    calcResult,
    updatePackage,
    removePackage,
    reorderPackages,
    setPackages,
    resetToDefaults,
  } = usePackageStore()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      if (!over) return

      if (active.id.toString().startsWith('template-')) {
        const data = active.data.current as {
          type: string
          name: string
          defaultPrice: number
          defaultMaxDuration: number
        }
        if (!data) return

        const typeColors: Record<string, string> = {
          hourly: '#00D4FF',
          daily: '#00FF88',
          weekly: '#FF6B35',
        }
        const typeNames: Record<string, string> = {
          hourly: '小时体验套餐',
          daily: '全天无限租套餐',
          weekly: '短期周租套餐',
        }
        const typePromo: Record<string, string> = {
          hourly: '轻松充电，即租即用',
          daily: '一天无忧，电量满满',
          weekly: '一周畅租，超值划算',
        }

        const existingCount = packages.filter(
          (p) => p.type === data.type
        ).length

        const newPkg: RentalPackage = {
          id: `pkg-${data.type}-${++idCounter}`,
          type: data.type as RentalPackage['type'],
          name: existingCount > 0 ? `${typeNames[data.type]} ${existingCount + 1}` : typeNames[data.type],
          basePrice: data.defaultPrice,
          maxDuration: data.defaultMaxDuration,
          tieredPricing: false,
          priceTiers: [],
          discountRules: [],
          promoText: typePromo[data.type],
          promoStyle: {
            fontSize: 14,
            color: typeColors[data.type],
            bold: data.type !== 'hourly',
            italic: data.type === 'weekly',
          },
          order: packages.length,
        }
        setPackages([...packages, newPkg])
        return
      }

      if (active.id !== over.id) {
        const oldIndex = packages.findIndex((p) => p.id === active.id)
        const newIndex = packages.findIndex((p) => p.id === over.id)
        if (oldIndex !== -1 && newIndex !== -1) {
          const reordered = arrayMove(packages, oldIndex, newIndex).map(
            (p, i) => ({ ...p, order: i })
          )
          setPackages(reordered)
        }
      }
    },
    [packages, setPackages]
  )

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0a0a1a] overflow-hidden">
      <header className="h-14 min-h-[56px] border-b border-[#2a2a4a] bg-[#12122a] flex items-center px-6 shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <BatteryCharging size={24} className="text-[#00D4FF]" />
            <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-[#00FF88] rounded-full animate-pulse" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-wide">
              共享充电宝租借套餐规则配置器
            </h1>
            <p className="text-[10px] text-gray-600">
              Power Bank Rental Package Rule Configurator
            </p>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs text-gray-600">
            后端服务 :8870 · 调试页面 :3861
          </span>
          <button
            onClick={resetToDefaults}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#2a2a4a] text-xs text-gray-500 hover:text-[#00D4FF] hover:border-[#00D4FF] transition-colors"
          >
            <RotateCcw size={12} />
            重置默认
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <ComponentPanel />
          <SortablePackageList
            packages={packages}
            onUpdate={updatePackage}
            onRemove={removePackage}
            highlightedId={calcResult?.packageId}
          />
          <CalculatorPanel />
        </DndContext>
      </div>
    </div>
  )
}

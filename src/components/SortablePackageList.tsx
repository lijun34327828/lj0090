import { useDroppable } from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import type { RentalPackage } from '@/types'
import PackageCard from './PackageCard'

interface SortablePackageListProps {
  packages: RentalPackage[]
  onUpdate: (id: string, updates: Partial<RentalPackage>) => void
  onRemove: (id: string) => void
  highlightedId?: string | null
}

export default function SortablePackageList({
  packages,
  onUpdate,
  onRemove,
  highlightedId,
}: SortablePackageListProps) {
  const { setNodeRef, isOver } = useDroppable({ id: 'canvas-droppable' })

  const sortedPackages = [...packages].sort((a, b) => a.order - b.order)

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 overflow-y-auto p-4 space-y-4 transition-all duration-300 ${
        isOver ? 'bg-[#1a1a3e]' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-sm font-bold text-[#00D4FF] tracking-wider uppercase">
          配置画布
        </h2>
        <span className="text-xs text-gray-600">
          {packages.length} 个套餐 · 拖拽手柄排序
        </span>
      </div>

      <SortableContext
        items={sortedPackages.map((p) => p.id)}
        strategy={verticalListSortingStrategy}
      >
        {sortedPackages.map((pkg) => (
          <SortablePackageItem
            key={pkg.id}
            pkg={pkg}
            onUpdate={onUpdate}
            onRemove={onRemove}
            isHighlighted={highlightedId === pkg.id}
          />
        ))}
      </SortableContext>

      {packages.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-gray-600">
          <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#2a2a4a] flex items-center justify-center mb-4">
            <GripVertical size={24} className="text-[#2a2a4a]" />
          </div>
          <p className="text-sm">从左侧面板拖拽套餐组件到此处</p>
        </div>
      )}
    </div>
  )
}

function SortablePackageItem({
  pkg,
  onUpdate,
  onRemove,
  isHighlighted,
}: {
  pkg: RentalPackage
  onUpdate: (id: string, updates: Partial<RentalPackage>) => void
  onRemove: (id: string) => void
  isHighlighted: boolean
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: pkg.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 'auto' as const,
  }

  return (
    <div ref={setNodeRef} style={style} className="flex gap-2 items-start">
      <div
        {...attributes}
        {...listeners}
        className="mt-4 cursor-grab active:cursor-grabbing p-1 rounded hover:bg-[#2a2a4a] text-gray-600 hover:text-gray-400 transition-colors"
      >
        <GripVertical size={16} />
      </div>
      <div className="flex-1">
        <PackageCard
          pkg={pkg}
          onUpdate={onUpdate}
          onRemove={onRemove}
          isHighlighted={isHighlighted}
        />
      </div>
    </div>
  )
}

import { useDraggable } from '@dnd-kit/core'
import { Zap, Sun, CalendarDays } from 'lucide-react'

const TEMPLATES = [
  {
    type: 'hourly' as const,
    name: '小时体验套餐',
    icon: Zap,
    color: '#00D4FF',
    desc: '按小时计费的短期体验方案',
    defaultPrice: 5,
    defaultMaxDuration: 3,
  },
  {
    type: 'daily' as const,
    name: '全天无限租套餐',
    icon: Sun,
    color: '#00FF88',
    desc: '全天不限次数的租赁方案',
    defaultPrice: 25,
    defaultMaxDuration: 24,
  },
  {
    type: 'weekly' as const,
    name: '短期周租套餐',
    icon: CalendarDays,
    color: '#FF6B35',
    desc: '一周起租的超值优惠方案',
    defaultPrice: 99,
    defaultMaxDuration: 168,
  },
]

export default function ComponentPanel() {
  return (
    <div className="w-64 min-w-[256px] h-full bg-[#12122a] border-r border-[#2a2a4a] flex flex-col">
      <div className="p-4 border-b border-[#2a2a4a]">
        <h2 className="text-sm font-bold text-[#00D4FF] tracking-wider uppercase">
          组件面板
        </h2>
        <p className="text-xs text-gray-500 mt-1">拖拽到画布添加套餐</p>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {TEMPLATES.map((tmpl) => (
          <DraggableTemplate key={tmpl.type} template={tmpl} />
        ))}
      </div>
    </div>
  )
}

function DraggableTemplate({
  template,
}: {
  template: (typeof TEMPLATES)[number]
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `template-${template.type}`,
      data: {
        type: template.type,
        name: template.name,
        defaultPrice: template.defaultPrice,
        defaultMaxDuration: template.defaultMaxDuration,
      },
    })

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined

  const Icon = template.icon

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`
        group relative p-4 rounded-xl cursor-grab active:cursor-grabbing
        border border-[#2a2a4a] bg-[#1a1a2e] hover:border-[${template.color}]
        transition-all duration-300 hover:shadow-lg hover:shadow-[${template.color}]/20
        ${isDragging ? 'opacity-50 scale-95' : 'opacity-100'}
      `}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 group-hover:scale-110"
          style={{ backgroundColor: `${template.color}20` }}
        >
          <Icon
            size={20}
            style={{ color: template.color }}
            className="transition-all duration-300 group-hover:drop-shadow-[0_0_8px_var(--glow-color)]"
          />
        </div>
        <div className="flex-1 min-w-0">
          <div
            className="text-sm font-bold truncate"
            style={{ color: template.color }}
          >
            {template.name}
          </div>
          <div className="text-xs text-gray-500 truncate">{template.desc}</div>
        </div>
      </div>
      <div
        className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          boxShadow: `inset 0 0 20px ${template.color}15, 0 0 20px ${template.color}10`,
        }}
      />
    </div>
  )
}

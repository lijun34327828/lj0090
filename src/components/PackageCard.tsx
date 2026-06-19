import { useState } from 'react'
import { Trash2, ChevronDown, ChevronUp, Plus, X } from 'lucide-react'
import type { RentalPackage, DiscountRule, PromoStyle } from '@/types'

interface PackageCardProps {
  pkg: RentalPackage
  onUpdate: (id: string, updates: Partial<RentalPackage>) => void
  onRemove: (id: string) => void
  isHighlighted?: boolean
}

const TYPE_COLORS: Record<string, string> = {
  hourly: '#00D4FF',
  daily: '#00FF88',
  weekly: '#FF6B35',
}

export default function PackageCard({
  pkg,
  onUpdate,
  onRemove,
  isHighlighted,
}: PackageCardProps) {
  const [expanded, setExpanded] = useState(true)
  const color = TYPE_COLORS[pkg.type] || '#00D4FF'

  return (
    <div
      className={`
        rounded-2xl border transition-all duration-500 overflow-hidden
        ${isHighlighted
          ? 'border-[' + color + '] shadow-[0_0_30px_' + color + '30]'
          : 'border-[#2a2a4a]'
        }
        bg-[#1a1a2e] hover:border-[#3a3a5a]
      `}
      style={
        isHighlighted
          ? {
              borderColor: color,
              boxShadow: `0 0 30px ${color}30`,
              animation: 'pulse-border 2s ease-in-out infinite',
            }
          : undefined
      }
    >
      <div
        className="flex items-center justify-between p-4 cursor-pointer select-none"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}60` }}
          />
          <span className="text-sm font-bold" style={{ color }}>
            {pkg.name}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">
            ¥{pkg.basePrice} / {pkg.maxDuration}h
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onRemove(pkg.id)
            }}
            className="p-1 rounded-lg hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-colors"
          >
            <Trash2 size={14} />
          </button>
          {expanded ? (
            <ChevronUp size={14} className="text-gray-500" />
          ) : (
            <ChevronDown size={14} className="text-gray-500" />
          )}
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 space-y-4">
          <BasicFields pkg={pkg} onUpdate={onUpdate} color={color} />
          <DiscountRulesEditor pkg={pkg} onUpdate={onUpdate} />
          <PromoTextEditor pkg={pkg} onUpdate={onUpdate} color={color} />
        </div>
      )}
    </div>
  )
}

function BasicFields({
  pkg,
  onUpdate,
  color,
}: {
  pkg: RentalPackage
  onUpdate: (id: string, updates: Partial<RentalPackage>) => void
  color: string
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="block text-xs text-gray-500 mb-1">套餐名称</label>
        <input
          type="text"
          value={pkg.name}
          onChange={(e) => onUpdate(pkg.id, { name: e.target.value })}
          className="w-full bg-[#12122a] border border-[#2a2a4a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00D4FF] transition-colors"
        />
      </div>
      <div>
        <label className="block text-xs text-gray-500 mb-1">基础定价 (元)</label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={pkg.basePrice}
          onChange={(e) =>
            onUpdate(pkg.id, { basePrice: parseFloat(e.target.value) || 0 })
          }
          className="w-full bg-[#12122a] border border-[#2a2a4a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00D4FF] transition-colors"
        />
      </div>
      <div>
        <label className="block text-xs text-gray-500 mb-1">
          可用时长上限 (小时)
        </label>
        <input
          type="number"
          min="0.5"
          step="0.5"
          value={pkg.maxDuration}
          onChange={(e) =>
            onUpdate(pkg.id, {
              maxDuration: parseFloat(e.target.value) || 0,
            })
          }
          className="w-full bg-[#12122a] border border-[#2a2a4a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00D4FF] transition-colors"
        />
      </div>
      <div>
        <label className="block text-xs text-gray-500 mb-1">
          每小时折算价
        </label>
        <div className="bg-[#12122a] border border-[#2a2a4a] rounded-lg px-3 py-2 text-sm text-gray-400">
          ¥{pkg.maxDuration > 0 ? (pkg.basePrice / pkg.maxDuration).toFixed(2) : '—'}/h
        </div>
      </div>
    </div>
  )
}

function DiscountRulesEditor({
  pkg,
  onUpdate,
}: {
  pkg: RentalPackage
  onUpdate: (id: string, updates: Partial<RentalPackage>) => void
}) {
  const addRule = () => {
    const newRule: DiscountRule = {
      id: `dr-${Date.now()}`,
      percentage: 90,
      startTime: '09:00',
      endTime: '12:00',
      enabled: true,
    }
    onUpdate(pkg.id, { discountRules: [...pkg.discountRules, newRule] })
  }

  const updateRule = (ruleId: string, updates: Partial<DiscountRule>) => {
    onUpdate(pkg.id, {
      discountRules: pkg.discountRules.map((r) =>
        r.id === ruleId ? { ...r, ...updates } : r
      ),
    })
  }

  const removeRule = (ruleId: string) => {
    onUpdate(pkg.id, {
      discountRules: pkg.discountRules.filter((r) => r.id !== ruleId),
    })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs text-gray-500">限时折扣规则</label>
        <button
          onClick={addRule}
          className="flex items-center gap-1 text-xs text-[#00FF88] hover:text-[#00FF88]/80 transition-colors"
        >
          <Plus size={12} />
          添加规则
        </button>
      </div>
      <div className="space-y-2">
        {pkg.discountRules.map((rule) => (
          <div
            key={rule.id}
            className={`p-3 rounded-lg border transition-all duration-300 ${
              rule.enabled
                ? 'border-[#00FF88]/30 bg-[#00FF88]/5'
                : 'border-[#2a2a4a] bg-[#12122a] opacity-60'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rule.enabled}
                  onChange={(e) => updateRule(rule.id, { enabled: e.target.checked })}
                  className="w-3 h-3 accent-[#00FF88]"
                />
                <span className="text-xs text-gray-400">
                  {rule.enabled ? '已启用' : '已禁用'}
                </span>
              </label>
              <button
                onClick={() => removeRule(rule.id)}
                className="p-1 rounded hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-colors"
              >
                <X size={12} />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] text-gray-600 mb-0.5">
                  折扣 (%)
                </label>
                <input
                  type="number"
                  min="1"
                  max="99"
                  value={rule.percentage}
                  onChange={(e) =>
                    updateRule(rule.id, {
                      percentage: parseInt(e.target.value) || 100,
                    })
                  }
                  className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-[#00FF88] transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-600 mb-0.5">
                  开始时间
                </label>
                <input
                  type="time"
                  value={rule.startTime}
                  onChange={(e) =>
                    updateRule(rule.id, { startTime: e.target.value })
                  }
                  className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-[#00FF88] transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-600 mb-0.5">
                  结束时间
                </label>
                <input
                  type="time"
                  value={rule.endTime}
                  onChange={(e) =>
                    updateRule(rule.id, { endTime: e.target.value })
                  }
                  className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-[#00FF88] transition-colors"
                />
              </div>
            </div>
            <div className="mt-1 text-[10px] text-[#00FF88]/60">
              {rule.percentage}% = {((100 - rule.percentage) / 10).toFixed(1)}折优惠
            </div>
          </div>
        ))}
        {pkg.discountRules.length === 0 && (
          <div className="text-xs text-gray-600 text-center py-2">
            暂无折扣规则
          </div>
        )}
      </div>
    </div>
  )
}

function PromoTextEditor({
  pkg,
  onUpdate,
  color,
}: {
  pkg: RentalPackage
  onUpdate: (id: string, updates: Partial<RentalPackage>) => void
  color: string
}) {
  const updateStyle = (updates: Partial<PromoStyle>) => {
    onUpdate(pkg.id, { promoStyle: { ...pkg.promoStyle, ...updates } })
  }

  return (
    <div>
      <label className="block text-xs text-gray-500 mb-1">优惠宣传文字</label>
      <input
        type="text"
        value={pkg.promoText}
        onChange={(e) => onUpdate(pkg.id, { promoText: e.target.value })}
        className="w-full bg-[#12122a] border border-[#2a2a4a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00D4FF] transition-colors mb-2"
      />
      <div
        className="p-3 rounded-lg border border-[#2a2a4a] bg-[#12122a] mb-2 min-h-[36px] flex items-center"
        style={{
          fontSize: `${pkg.promoStyle.fontSize}px`,
          color: pkg.promoStyle.color,
          fontWeight: pkg.promoStyle.bold ? 'bold' : 'normal',
          fontStyle: pkg.promoStyle.italic ? 'italic' : 'normal',
        }}
      >
        {pkg.promoText || '预览文字'}
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <select
          value={pkg.promoStyle.fontSize}
          onChange={(e) => updateStyle({ fontSize: parseInt(e.target.value) })}
          className="bg-[#1a1a2e] border border-[#2a2a4a] rounded px-2 py-1 text-xs text-white focus:outline-none"
        >
          {[12, 14, 16, 18, 20, 24, 28].map((s) => (
            <option key={s} value={s}>
              {s}px
            </option>
          ))}
        </select>
        <input
          type="color"
          value={pkg.promoStyle.color}
          onChange={(e) => updateStyle({ color: e.target.value })}
          className="w-7 h-7 rounded cursor-pointer border border-[#2a2a4a] bg-transparent"
        />
        <button
          onClick={() => updateStyle({ bold: !pkg.promoStyle.bold })}
          className={`px-2 py-1 rounded text-xs font-bold border transition-colors ${
            pkg.promoStyle.bold
              ? 'border-[#00D4FF] text-[#00D4FF] bg-[#00D4FF]/10'
              : 'border-[#2a2a4a] text-gray-500'
          }`}
        >
          B
        </button>
        <button
          onClick={() => updateStyle({ italic: !pkg.promoStyle.italic })}
          className={`px-2 py-1 rounded text-xs italic border transition-colors ${
            pkg.promoStyle.italic
              ? 'border-[#00D4FF] text-[#00D4FF] bg-[#00D4FF]/10'
              : 'border-[#2a2a4a] text-gray-500'
          }`}
        >
          I
        </button>
      </div>
    </div>
  )
}

import { useMemo, useState } from 'react'
import { Trash2, ChevronDown, ChevronUp, Plus, X } from 'lucide-react'
import type { RentalPackage, DiscountRule, PromoStyle, PriceTier } from '@/types'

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
          {pkg.tieredPricing && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30">
              阶梯计费
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">
            {pkg.tieredPricing
              ? `阶梯价 / ${pkg.maxDuration}h`
              : `¥${pkg.basePrice} / ${pkg.maxDuration}h`}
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
          {pkg.tieredPricing && (
            <PriceTiersEditor pkg={pkg} onUpdate={onUpdate} />
          )}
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
  const handleToggleTiered = () => {
    const newTiered = !pkg.tieredPricing
    if (newTiered && pkg.priceTiers.length === 0) {
      onUpdate(pkg.id, {
        tieredPricing: newTiered,
        priceTiers: [
          {
            id: `tier-${Date.now()}`,
            startHour: 0,
            endHour: Math.min(1, pkg.maxDuration),
            pricePerHour: pkg.basePrice > 0 ? pkg.basePrice / Math.max(1, pkg.maxDuration) : 1,
          },
        ],
      })
    } else {
      onUpdate(pkg.id, { tieredPricing: newTiered })
    }
  }

  return (
    <div className="space-y-3">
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
        {!pkg.tieredPricing && (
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
        )}
        {pkg.tieredPricing && (
          <div>
            <label className="block text-xs text-gray-500 mb-1">阶梯计费</label>
            <div className="bg-[#12122a] border border-purple-500/30 rounded-lg px-3 py-2 text-sm text-purple-400">
              按阶梯区间分段计费
            </div>
          </div>
        )}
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
            {pkg.tieredPricing
              ? '见阶梯区间'
              : `¥${pkg.maxDuration > 0 ? (pkg.basePrice / pkg.maxDuration).toFixed(2) : '—'}/h`}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between p-3 rounded-lg bg-[#12122a] border border-[#2a2a4a]">
        <div>
          <div className="text-xs text-white font-medium">启用阶梯计费</div>
          <div className="text-[10px] text-gray-600 mt-0.5">
            开启后按租借时长分段累计计费，替代固定基础定价
          </div>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={pkg.tieredPricing}
            onChange={handleToggleTiered}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-[#2a2a4a] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
        </label>
      </div>
    </div>
  )
}

interface TierValidation {
  hasGap: boolean
  hasOverlap: boolean
  startFromZero: boolean
  endsWithinLimit: boolean
  invalidRanges: boolean
  errorMessage: string | null
}

function validateTiers(tiers: PriceTier[], maxDuration: number): TierValidation {
  const result: TierValidation = {
    hasGap: false,
    hasOverlap: false,
    startFromZero: true,
    endsWithinLimit: true,
    invalidRanges: false,
    errorMessage: null,
  }

  if (tiers.length === 0) {
    result.errorMessage = '请至少添加一个阶梯区间'
    return result
  }

  const sorted = [...tiers].sort((a, b) => a.startHour - b.startHour)

  if (sorted[0].startHour !== 0) {
    result.startFromZero = false
    result.errorMessage = '首个阶梯必须从 0 小时开始'
    return result
  }

  for (let i = 0; i < sorted.length; i++) {
    const t = sorted[i]
    if (t.endHour <= t.startHour) {
      result.invalidRanges = true
      result.errorMessage = `第 ${i + 1} 个阶梯：截止小时数必须大于起始小时数`
      return result
    }
    if (t.endHour > maxDuration) {
      result.endsWithinLimit = false
      result.errorMessage = `第 ${i + 1} 个阶梯：截止小时数不能超过套餐可用时长上限 ${maxDuration}h`
      return result
    }
  }

  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1]
    const curr = sorted[i]
    if (curr.startHour > prev.endHour) {
      result.hasGap = true
      result.errorMessage = `阶梯间存在空隙：第 ${i} 段结束于 ${prev.endHour}h，第 ${i + 1} 段开始于 ${curr.startHour}h`
      return result
    }
    if (curr.startHour < prev.endHour) {
      result.hasOverlap = true
      result.errorMessage = `阶梯间存在重叠：第 ${i} 段结束于 ${prev.endHour}h，第 ${i + 1} 段开始于 ${curr.startHour}h`
      return result
    }
  }

  return result
}

function PriceTiersEditor({
  pkg,
  onUpdate,
}: {
  pkg: RentalPackage
  onUpdate: (id: string, updates: Partial<RentalPackage>) => void
}) {
  const validation = useMemo(
    () => validateTiers(pkg.priceTiers, pkg.maxDuration),
    [pkg.priceTiers, pkg.maxDuration]
  )

  const addTier = () => {
    const sorted = [...pkg.priceTiers].sort((a, b) => a.startHour - b.startHour)
    const lastTier = sorted[sorted.length - 1]
    const startHour = lastTier ? lastTier.endHour : 0
    const endHour = Math.min(startHour + 1, pkg.maxDuration)
    const newTier: PriceTier = {
      id: `tier-${Date.now()}`,
      startHour,
      endHour,
      pricePerHour: lastTier ? lastTier.pricePerHour : 1,
    }
    onUpdate(pkg.id, { priceTiers: [...pkg.priceTiers, newTier] })
  }

  const updateTier = (tierId: string, updates: Partial<PriceTier>) => {
    onUpdate(pkg.id, {
      priceTiers: pkg.priceTiers.map((t) =>
        t.id === tierId ? { ...t, ...updates } : t
      ),
    })
  }

  const removeTier = (tierId: string) => {
    onUpdate(pkg.id, {
      priceTiers: pkg.priceTiers.filter((t) => t.id !== tierId),
    })
  }

  const sortedTiers = [...pkg.priceTiers].sort((a, b) => a.startHour - b.startHour)
  const hasError = validation.errorMessage !== null

  return (
    <div className="p-3 rounded-xl border border-purple-500/20 bg-purple-500/5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <label className="text-xs font-medium text-purple-400">阶梯计费区间</label>
          <div className="text-[10px] text-gray-600 mt-0.5">
            按租借时长分段设置单价，区间之间不能有空隙或重叠
          </div>
        </div>
        <button
          onClick={addTier}
          className="flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 transition-colors"
        >
          <Plus size={12} />
          添加区间
        </button>
      </div>

      {hasError && (
        <div className="mb-3 p-2 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-start gap-2">
          <X size={14} className="mt-0.5 shrink-0" />
          <span>{validation.errorMessage}</span>
        </div>
      )}

      <div className="space-y-2">
        {sortedTiers.map((tier, index) => (
          <div
            key={tier.id}
            className={`p-2.5 rounded-lg border transition-all ${
              hasError
                ? 'border-red-500/30 bg-red-500/5'
                : 'border-[#2a2a4a] bg-[#12122a]'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 font-mono">
                  第{index + 1}段
                </span>
                <span className="text-[10px] text-gray-600">
                  {tier.endHour > tier.startHour
                    ? `区间容量: ${(tier.endHour - tier.startHour).toFixed(2)}h`
                    : ''}
                </span>
              </div>
              {sortedTiers.length > 1 && (
                <button
                  onClick={() => removeTier(tier.id)}
                  className="p-0.5 rounded hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-colors"
                >
                  <X size={12} />
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] text-gray-600 mb-0.5">
                  起始(h)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={tier.startHour}
                  onChange={(e) =>
                    updateTier(tier.id, {
                      startHour: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-600 mb-0.5">
                  截止(h)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={tier.endHour}
                  onChange={(e) =>
                    updateTier(tier.id, {
                      endHour: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-600 mb-0.5">
                  单价(元/h)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={tier.pricePerHour}
                  onChange={(e) =>
                    updateTier(tier.id, {
                      pricePerHour: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>
            </div>
            <div className="mt-1.5 text-[10px] text-purple-400/70">
              本区间费用上限: ¥{((tier.endHour - tier.startHour) * tier.pricePerHour).toFixed(2)}
            </div>
          </div>
        ))}
        {sortedTiers.length === 0 && (
          <div className="text-xs text-gray-600 text-center py-3 rounded-lg border border-dashed border-[#2a2a4a]">
            暂无阶梯区间，点击上方「添加区间」按钮
          </div>
        )}
      </div>

      {!hasError && sortedTiers.length > 0 && (
        <div className="mt-3 p-2 rounded-lg bg-[#00FF88]/5 border border-[#00FF88]/20 text-[10px] text-[#00FF88]/80 flex items-center gap-1.5">
          <svg viewBox="0 0 16 16" className="w-3 h-3 fill-current" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
            <path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425z"/>
          </svg>
          阶梯区间配置有效：覆盖 0h ~ {sortedTiers[sortedTiers.length - 1].endHour}h
        </div>
      )}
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

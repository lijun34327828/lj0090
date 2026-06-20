import { useEffect, useCallback } from 'react'
import { Calculator, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react'
import { usePackageStore } from '@/store/usePackageStore'
import type { CalculateResponse } from '@/types'

export default function CalculatorPanel() {
  const { packages, durationHours, calcResult, isCalculating, setDurationHours, setCalcResult, setIsCalculating } =
    usePackageStore()

  const calculate = useCallback(async () => {
    if (durationHours <= 0) {
      setCalcResult(null)
      return
    }
    setIsCalculating(true)
    try {
      const res = await fetch('/api/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ durationHours, packages }),
      })
      const data = await res.json()
      if (data.success) {
        setCalcResult(data.data)
      }
    } catch {
      setCalcResult(null)
    } finally {
      setIsCalculating(false)
    }
  }, [durationHours, packages, setCalcResult, setIsCalculating])

  useEffect(() => {
    const timer = setTimeout(calculate, 300)
    return () => clearTimeout(timer)
  }, [calculate])

  const handleDurationChange = (val: string) => {
    const num = parseFloat(val)
    setDurationHours(isNaN(num) ? 0 : num)
  }

  return (
    <div className="w-80 min-w-[320px] h-full bg-[#12122a] border-l border-[#2a2a4a] flex flex-col">
      <div className="p-4 border-b border-[#2a2a4a]">
        <div className="flex items-center gap-2">
          <Calculator size={16} className="text-[#00D4FF]" />
          <h2 className="text-sm font-bold text-[#00D4FF] tracking-wider uppercase">
            费用演算
          </h2>
        </div>
      </div>

      <div className="p-4 space-y-4 flex-1 overflow-y-auto">
        <DurationInput
          value={durationHours}
          onChange={handleDurationChange}
        />

        {isCalculating && (
          <div className="flex items-center justify-center gap-2 text-gray-500">
            <RefreshCw size={14} className="animate-spin" />
            <span className="text-xs">计算中...</span>
          </div>
        )}

        {calcResult && !isCalculating && (
          <CalcResultDisplay result={calcResult} />
        )}
      </div>
    </div>
  )
}

function DurationInput({
  value,
  onChange,
}: {
  value: number
  onChange: (val: string) => void
}) {
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-2">模拟租借时长</label>
      <div className="relative">
        <input
          type="number"
          min="0"
          step="0.5"
          value={value || ''}
          placeholder="输入时长"
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl px-4 py-3 text-2xl font-bold text-white text-center focus:outline-none focus:border-[#00D4FF] transition-all duration-300 placeholder:text-gray-700"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-500">
          小时
        </span>
      </div>
      <div className="flex gap-2 mt-2">
        {[1, 2, 5, 12, 24, 48].map((h) => (
          <button
            key={h}
            onClick={() => onChange(String(h))}
            className="flex-1 py-1 text-xs rounded-lg border border-[#2a2a4a] text-gray-500 hover:text-[#00D4FF] hover:border-[#00D4FF] transition-colors"
          >
            {h}h
          </button>
        ))}
      </div>
    </div>
  )
}

function CalcResultDisplay({ result }: { result: CalculateResponse }) {
  if (result.blocked) {
    return (
      <div className="rounded-xl border-2 border-[#FF6B35] bg-[#FF6B35]/10 p-4 animate-[pulse-border_2s_ease-in-out_infinite]">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle size={18} className="text-[#FF6B35]" />
          <span className="text-sm font-bold text-[#FF6B35]">超时拦截</span>
        </div>
        <p className="text-xs text-[#FF6B35]/80">{result.blockedReason}</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <CheckCircle size={16} className="text-[#00FF88]" />
        <span className="text-xs text-[#00FF88]">匹配成功</span>
      </div>

      <div className="rounded-xl bg-[#1a1a2e] border border-[#2a2a4a] p-4">
        <div className="text-xs text-gray-500 mb-1">匹配套餐</div>
        <div className="text-sm font-bold text-[#00D4FF] mb-3">
          {result.packageName}
        </div>

        <div className="space-y-2">
          {result.breakdown.map((item, i) => {
            const isTieredHeader = item.amount === 0 && item.label.includes('阶梯计费')
            const isTieredSubItem = item.label.includes('段') && item.label.includes('~') && item.label.includes('×')
            const isTieredTotal = item.label === '阶梯累计总价'
            const isLast = i === result.breakdown.length - 1

            if (isTieredHeader) {
              return (
                <div key={i} className="mt-2 mb-1 flex items-center gap-2">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30 font-medium">
                    {item.label}
                  </span>
                </div>
              )
            }

            if (isTieredSubItem) {
              return (
                <div key={i} className="flex items-center justify-between pl-3 border-l-2 border-purple-500/30">
                  <span className="text-xs text-purple-300/80">
                    {item.label}
                  </span>
                  <span className="text-sm font-mono text-purple-300/80">
                    ¥{item.amount.toFixed(2)}
                  </span>
                </div>
              )
            }

            if (isTieredTotal) {
              return (
                <div key={i} className="flex items-center justify-between pt-1 border-t border-purple-500/20">
                  <span className="text-xs text-purple-400 font-medium">
                    {item.label}
                  </span>
                  <span className="text-sm font-mono text-purple-400 font-bold">
                    ¥{item.amount.toFixed(2)}
                  </span>
                </div>
              )
            }

            return (
              <div key={i} className="flex items-center justify-between">
                <span
                  className={`text-xs ${
                    item.amount < 0
                      ? 'text-[#00FF88]'
                      : isLast
                      ? 'text-white font-bold'
                      : 'text-gray-400'
                  }`}
                >
                  {item.label}
                </span>
                <span
                  className={`text-sm font-mono ${
                    item.amount < 0
                      ? 'text-[#00FF88]'
                      : isLast
                      ? 'text-white font-bold text-lg'
                      : 'text-gray-400'
                  }`}
                >
                  {item.amount < 0 ? '-' : ''}¥{Math.abs(item.amount).toFixed(2)}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {result.discountApplied && (
        <div className="rounded-xl bg-[#00FF88]/5 border border-[#00FF88]/20 p-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#00FF88]">
              {((result.discountPercentage || 100) / 10).toFixed(1).replace(/\.0$/, '')}折优惠
            </span>
          </div>
        </div>
      )}

      <div className="rounded-xl bg-gradient-to-r from-[#00D4FF]/10 to-[#00FF88]/10 border border-[#00D4FF]/20 p-4 text-center">
        <div className="text-xs text-gray-500 mb-1">应付金额</div>
        <div className="text-3xl font-bold text-white">
          ¥{result.finalAmount.toFixed(2)}
        </div>
      </div>
    </div>
  )
}

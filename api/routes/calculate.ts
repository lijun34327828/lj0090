import { Router, type Request, type Response } from 'express'
import type { CalculateRequest, CalculateResponse, RentalPackage, DiscountRule, PriceTier } from '../../shared/types.js'

const router = Router()

function formatDiscountPercentile(percentage: number): string {
  return (percentage / 10).toFixed(1).replace(/\.0$/, '') + '折'
}

function findActiveDiscount(discountRules: DiscountRule[]): DiscountRule | null {
  const now = new Date()
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  for (const rule of discountRules) {
    if (!rule.enabled) continue
    const [sh, sm] = rule.startTime.split(':').map(Number)
    const [eh, em] = rule.endTime.split(':').map(Number)
    const startMinutes = sh * 60 + sm
    const endMinutes = eh * 60 + em
    if (startMinutes <= endMinutes) {
      if (currentMinutes >= startMinutes && currentMinutes <= endMinutes) {
        return rule
      }
    } else {
      if (currentMinutes >= startMinutes || currentMinutes <= endMinutes) {
        return rule
      }
    }
  }
  return null
}

interface TieredResult {
  totalPrice: number
  breakdown: { label: string; amount: number }[]
}

function isValidPriceTiers(tiers: PriceTier[], maxDuration: number): boolean {
  if (!tiers || tiers.length === 0) return false
  const sorted = [...tiers].sort((a, b) => a.startHour - b.startHour)
  if (sorted[0].startHour !== 0) return false
  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i].endHour <= sorted[i].startHour) return false
    if (sorted[i].endHour > maxDuration) return false
    if (i > 0 && sorted[i].startHour !== sorted[i - 1].endHour) return false
  }
  return true
}

function calculateTieredPrice(durationHours: number, tiers: PriceTier[]): TieredResult {
  const sorted = [...tiers].sort((a, b) => a.startHour - b.startHour)
  const breakdown: { label: string; amount: number }[] = []
  let totalPrice = 0
  let remainingHours = durationHours

  for (const tier of sorted) {
    if (remainingHours <= 0) break
    const tierDuration = Math.min(tier.endHour - tier.startHour, remainingHours)
    const tierCost = tierDuration * tier.pricePerHour
    totalPrice += tierCost
    breakdown.push({
      label: `${tier.startHour}h~${tier.endHour}h段 (${tierDuration.toFixed(2)}h × ¥${tier.pricePerHour.toFixed(2)})`,
      amount: tierCost,
    })
    remainingHours -= tierDuration
  }

  return { totalPrice, breakdown }
}

function calculatePackagePrice(
  pkg: RentalPackage,
  durationHours: number
): { basePrice: number; tieredBreakdown: { label: string; amount: number }[] } {
  if (pkg.tieredPricing && isValidPriceTiers(pkg.priceTiers, pkg.maxDuration)) {
    const { totalPrice, breakdown } = calculateTieredPrice(durationHours, pkg.priceTiers)
    return { basePrice: totalPrice, tieredBreakdown: breakdown }
  }
  return { basePrice: pkg.basePrice, tieredBreakdown: [] }
}

router.post('/', (req: Request, res: Response): void => {
  const { durationHours, packages } = req.body as CalculateRequest

  if (typeof durationHours !== 'number' || durationHours <= 0) {
    res.status(400).json({
      success: false,
      error: 'durationHours must be a positive number',
    })
    return
  }

  const allExceeded = packages.every(p => p.maxDuration < durationHours)
  if (allExceeded) {
    const response: CalculateResponse = {
      matched: false,
      packageId: null,
      packageName: null,
      basePrice: 0,
      discountApplied: false,
      discountPercentage: null,
      finalAmount: 0,
      blocked: true,
      blockedReason: `租借时长 ${durationHours} 小时超出所有套餐可用时长上限，请调整时长或新增套餐`,
      breakdown: [],
    }
    res.status(200).json({ success: true, data: response })
    return
  }

  const eligible = packages.filter(p => p.maxDuration >= durationHours)

  const eligibleWithPrice = eligible.map(pkg => {
    const { basePrice } = calculatePackagePrice(pkg, durationHours)
    return { pkg, effectivePrice: basePrice }
  })

  eligibleWithPrice.sort((a, b) => a.effectivePrice - b.effectivePrice)

  const matched: RentalPackage = eligibleWithPrice[0].pkg
  const { basePrice, tieredBreakdown } = calculatePackagePrice(matched, durationHours)
  const discount = findActiveDiscount(matched.discountRules)

  const discountApplied = discount !== null
  const discountPercentage = discount ? discount.percentage : null
  const discountAmount = discount ? basePrice * (1 - discount.percentage / 100) : 0
  const finalAmount = basePrice - discountAmount

  const breakdown: { label: string; amount: number }[] = []

  if (matched.tieredPricing && tieredBreakdown.length > 0) {
    breakdown.push({ label: `阶梯计费（${matched.name}）`, amount: 0 })
    for (const item of tieredBreakdown) {
      breakdown.push(item)
    }
    breakdown.push({ label: '阶梯累计总价', amount: basePrice })
  } else {
    breakdown.push({ label: `基础定价（${matched.name}）`, amount: basePrice })
  }

  if (discountApplied) {
    breakdown.push({
      label: `限时优惠（${formatDiscountPercentile(discount!.percentage)}）`,
      amount: -discountAmount,
    })
  }

  breakdown.push({ label: '应付金额', amount: finalAmount })

  const response: CalculateResponse = {
    matched: true,
    packageId: matched.id,
    packageName: matched.name,
    basePrice,
    discountApplied,
    discountPercentage,
    finalAmount,
    blocked: false,
    blockedReason: null,
    breakdown,
  }

  res.status(200).json({ success: true, data: response })
})

export default router

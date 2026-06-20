import { Router, type Request, type Response } from 'express'
import type { CalculateRequest, CalculateResponse, RentalPackage, DiscountRule } from '../../shared/types.js'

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

  const eligible = packages
    .filter(p => p.maxDuration >= durationHours)
    .sort((a, b) => a.basePrice - b.basePrice)

  const matched: RentalPackage = eligible[0]
  const discount = findActiveDiscount(matched.discountRules)

  const basePrice = matched.basePrice
  const discountApplied = discount !== null
  const discountPercentage = discount ? discount.percentage : null
  const discountAmount = discount ? basePrice * (1 - discount.percentage / 100) : 0
  const finalAmount = basePrice - discountAmount

  const breakdown: { label: string; amount: number }[] = [
    { label: `基础定价（${matched.name}）`, amount: basePrice },
  ]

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

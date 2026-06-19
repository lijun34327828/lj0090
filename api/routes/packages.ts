import { Router, type Request, type Response } from 'express'
import type { RentalPackage } from '../../shared/types.js'

const router = Router()

let packages: RentalPackage[] = []

router.get('/', (req: Request, res: Response): void => {
  const sorted = [...packages].sort((a, b) => a.order - b.order)
  res.status(200).json({ success: true, data: sorted })
})

router.post('/', (req: Request, res: Response): void => {
  const newPackage = req.body as RentalPackage

  if (!newPackage.id || !newPackage.name || !newPackage.type) {
    res.status(400).json({ success: false, error: 'Missing required fields: id, name, type' })
    return
  }

  const existingIndex = packages.findIndex(p => p.id === newPackage.id)
  if (existingIndex >= 0) {
    packages[existingIndex] = newPackage
  } else {
    packages.push(newPackage)
  }

  res.status(200).json({ success: true, data: newPackage })
})

export default router

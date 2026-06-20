export interface DiscountRule {
  id: string;
  percentage: number;
  startTime: string;
  endTime: string;
  enabled: boolean;
}

export interface PromoStyle {
  fontSize: number;
  color: string;
  bold: boolean;
  italic: boolean;
}

export interface PriceTier {
  id: string;
  startHour: number;
  endHour: number;
  pricePerHour: number;
}

export interface RentalPackage {
  id: string;
  type: "hourly" | "daily" | "weekly";
  name: string;
  basePrice: number;
  maxDuration: number;
  tieredPricing: boolean;
  priceTiers: PriceTier[];
  discountRules: DiscountRule[];
  promoText: string;
  promoStyle: PromoStyle;
  order: number;
}

export interface CalculateRequest {
  durationHours: number;
  packages: RentalPackage[];
}

export interface CalculateResponse {
  matched: boolean;
  packageId: string | null;
  packageName: string | null;
  basePrice: number;
  discountApplied: boolean;
  discountPercentage: number | null;
  finalAmount: number;
  blocked: boolean;
  blockedReason: string | null;
  breakdown: { label: string; amount: number }[];
}

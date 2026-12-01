export type Lang = 'ru' | 'en';
export type Currency = 'RUB' | 'USD' | 'EUR';
export type SaleMode = 'fixed' | 'auction' | 'partial';
export type ConditionGrade = 'A' | 'B' | 'C' | 'MIX';

export type CategoryId =
  | 'appliances'
  | 'electronics'
  | 'tools'
  | 'apparel'
  | 'furniture'
  | 'beauty'
  | 'kids'
  | 'office';

export type ActiveTab =
  | 'marketplace'
  | 'auctions'
  | 'rfqs'
  | 'valuator'
  | 'pricing';

export interface BilingualText {
  ru: string;
  en: string;
}

export interface ManifestItem {
  sku: string;
  name: BilingualText;
  brand: string;
  qty: number;
  grade: ConditionGrade;
  rrpRub: number;
  unitWholesaleRub: number;
  estResaleRub: number;
  hasMarking: boolean;
}

export interface SellerProfile {
  id: string;
  company: BilingualText;
  inn: string;
  city: BilingualText;
  verifiedKyc: boolean;
  dealsCompleted: number;
  avgDispatchHours: number;
  rating: number;
  disputeRatePct: number;
  memberSince: string;
  entityType: 'company' | 'ip';
}

export interface Lot {
  id: string;
  lotCode: string;
  title: BilingualText;
  subtitle: BilingualText;
  description: BilingualText;
  category: CategoryId;
  originReason: BilingualText;
  cityId: string;
  city: BilingualText;
  conditionGrade: ConditionGrade;
  saleMode: SaleMode;
  priceRub: number;
  rrpRub: number;
  qtyUnits: number;
  qtyTolerancePct: number;
  minPartialUnits?: number;
  pallets: number;
  weightKg: number;
  dimensionsCm: string;
  hasChestnyZnak: boolean;
  hasCertificates: boolean;
  hasVideoInspection: boolean;
  escrowProtected: boolean;
  instantBuyoutEligible: boolean;
  isUrgent?: boolean;
  isNew?: boolean;
  auctionEndsInSec?: number;
  bidCount?: number;
  bidStepRub?: number;
  highestBidder?: string;
  image: string;
  views: number;
  favorites: number;
  seller: SellerProfile;
  manifest: ManifestItem[];
}

export interface ProcurementRFQ {
  id: string;
  code: string;
  title: BilingualText;
  buyerCompany: BilingualText;
  category: CategoryId;
  budgetMinRub: number;
  budgetMaxRub: number;
  qtyLabel: BilingualText;
  city: BilingualText;
  acceptableGrades: ConditionGrade[];
  expiresInDays: number;
  offersCount: number;
  verifiedBuyer: boolean;
  postedAgo: BilingualText;
  notes: BilingualText;
  needsMarking: boolean;
}

export interface DealRecord {
  id: string;
  type: 'escrow_order' | 'auction_bid' | 'counter_offer' | 'rfq_quote';
  refCode: string;
  title: BilingualText;
  amountRub: number;
  units?: number;
  destinationCity?: BilingualText;
  inspectionAdded?: boolean;
  status: 'active' | 'escrow_locked' | 'leading_bid' | 'sent';
  createdAt: string;
}

export interface CityRoute {
  id: string;
  name: BilingualText;
  country: BilingualText;
  baseRatePerPalletRub: number;
  baseRatePerKgRub: number;
  transitDaysMin: number;
  transitDaysMax: number;
  isCrossBorder?: boolean;
}

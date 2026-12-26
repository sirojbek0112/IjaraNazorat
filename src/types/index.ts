export type PropertyType = 'kvartira' | 'hovli' | 'studio' | 'penthouse' | 'ofis';

export type RenovationType = 'yevro' | 'yaxshi' | 'orta' | 'ta_mirsiz';

export type OwnerType = 'egasi' | 'agentlik';

export type DemoVerificationStatus = 'demo_checked' | 'needs_review' | 'suspicious_price';

export interface Property {
  id: string;
  title: string;
  region: string;
  district: string;
  address: string;
  priceMonthly: number; // USD equivalent for clean demo comparison
  priceUzs: number;
  depositMonths: number;
  rooms: number;
  areaSqm: number;
  floor: number;
  totalFloors: number;
  propertyType: PropertyType;
  furnished: boolean;
  renovation: RenovationType;
  ownerType: OwnerType;
  ownerName: string;
  ownerPhone: string;
  ownerJoined: string;
  demoStatus: DemoVerificationStatus;
  demoTrustScore: number; // clearly labeled demo indicator 0-100
  isFeatured: boolean;
  isUserCreated?: boolean;
  lat: number;
  lng: number;
  images: string[];
  description: string;
  amenities: string[];
  createdAt: string;
  viewsCount: number;
}

export interface DistrictInfo {
  id: string;
  name: string;
  region: string;
  avgPriceUsd: number;
  listingsCount: number;
  changePercent: number;
  image: string;
  lat: number;
  lng: number;
  description: string;
}

export interface PriceTrendPoint {
  month: string;
  toshkent: number;
  samarqand: number;
  buxoro: number;
  vodiy: number;
  avgArea: number;
  demandIndex: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'ijarachi' | 'uy_egasi';
  joinedAt: string;
  avatarInitials: string;
  bio: string;
  isDemoGoogle?: boolean;
}

export interface DemoNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  type: 'info' | 'warning' | 'success';
}

export interface ReportSubmission {
  id: string;
  propertyId: string;
  propertyTitle: string;
  reason: string;
  details: string;
  createdAt: string;
  status: 'qabul_qilindi';
}

export interface FilterState {
  search: string;
  region: string;
  district: string;
  propertyType: string;
  rooms: string;
  minPrice: string;
  maxPrice: string;
  minArea: string;
  furnished: string;
  renovation: string;
  ownerType: string;
  onlyChecked: boolean;
  sortBy: 'recommended' | 'price_asc' | 'price_desc' | 'area_desc' | 'newest';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

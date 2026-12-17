export type UserRole = 'Pembeli' | 'Pemasok Baju' | 'Admin Tim ReWear';

export type ClothingCategory =
  | 'Atasan'
  | 'Bawahan'
  | 'Outerwear'
  | 'Dress'
  | 'Aksesoris';
export type ClothingSize = 'S' | 'M' | 'L' | 'XL' | 'XXL';
export type ConditionGrade = 'Like New 95%' | 'Very Good 90%' | 'Good 85%';
export type StockStatus = 'Ready' | 'Sold';
export type AvailabilityFilter = 'Semua' | 'Ready' | 'Sold';
export type PriceRangeFilter = 'Semua' | 'under50' | '50to75' | 'over75';

export type OrderStatus =
  | 'Menunggu Konfirmasi'
  | 'Diproses'
  | 'Dikemas Rapi'
  | 'Dikirim Ekspedisi'
  | 'Selesai'
  | 'Dibatalkan'
  | 'Pengajuan Retur'
  | 'Diretur (Dana Dikembalikan)';

export type ReturnReason =
  | 'Berubah Pikiran / Ingin Batal'
  | 'Ukuran Tidak Sesuai'
  | 'Cacat Tidak Tercatat'
  | 'Barang Tidak Sesuai Foto'
  | 'Lainnya';

export interface OrderReturnRequest {
  reason: ReturnReason;
  notes: string;
  photoFileName?: string;
  photoPreviewUrl?: string;
  submittedAt: string;
  decisionNote?: string;
}

export type ShippingArea =
  | 'Surabaya & Sidoarjo'
  | 'Jawa Timur'
  | 'Pulau Jawa'
  | 'Luar Jawa';

export type ShippingCourier =
  | 'Ambil di Tempat / COD'
  | 'J&T Reguler'
  | 'JNE REG'
  | 'SiCepat BEST';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  whatsapp: string;
  password: string;
  role: UserRole;
  createdAt: string;
}

export type SellSubmissionStatus =
  | 'Menunggu Kurasi'
  | 'Disetujui'
  | 'Dibeli Tim';

export interface ProductReview {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ClothingCategory;
  size: ClothingSize;
  condition: ConditionGrade;
  price: number;
  stockStatus: StockStatus;
  chestWidthCm: number; // Lebar Dada (LD) in cm
  lengthCm: number; // Panjang pakaian in cm
  honestConditionNote: string;
  imageUrl?: string;
  illustrationKey?: 'polo' | 'corduroy' | 'culottes' | 'bomber' | 'totebag';
  weeklyDrop?: boolean;
  reviews: ProductReview[];
}

export interface OrderItem {
  productId: string;
  productName: string;
  brand: string;
  price: number;
  size: ClothingSize;
  imageUrl?: string;
  illustrationKey?: 'polo' | 'corduroy' | 'culottes' | 'bomber' | 'totebag';
  reviewed: boolean;
}

export interface Order {
  id: string;
  userId?: string;
  customerEmail?: string;
  customerName: string;
  whatsapp: string;
  shippingAddress: string;
  shippingArea?: ShippingArea;
  courier?: ShippingCourier;
  shippingCost?: number;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  promoCodeApplied?: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
  cancelledAt?: string;
  returnRequest?: OrderReturnRequest;
}

export interface SellSubmission {
  id: string;
  userId?: string;
  sellerEmail?: string;
  sellerName: string;
  whatsapp: string;
  pickupAddress: string;
  pickupArea: 'Surabaya' | 'Sidoarjo';
  clothingType: string;
  quantity: number;
  estimatedCondition: ConditionGrade;
  photoPreviewUrl?: string;
  photoFileName?: string;
  estimatedCashback: number;
  status: SellSubmissionStatus;
  submittedAt: string;
}

export interface ProductFilterCriteria {
  search: string;
  category: ClothingCategory | 'Semua';
  availability: AvailabilityFilter;
  size: ClothingSize | 'Semua';
  condition: ConditionGrade | 'Semua';
  priceRange: PriceRangeFilter;
  weeklyDropOnly?: boolean;
}

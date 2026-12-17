import type {
  AuthUser,
  Order,
  OrderStatus,
  Product,
  ProductFilterCriteria,
  ReturnReason,
  SellSubmission,
  SellSubmissionStatus,
  ShippingArea,
  ShippingCourier,
} from '../types';

export const PROMO_CODE_REWEAR15 = 'REWEAR15';
export const PROMO_DISCOUNT_RATE = 0.15;
export const CASHBACK_PER_PIECE = 5000;
export const EARLY_SUPPLIER_LIMIT = 30;

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  'Menunggu Konfirmasi',
  'Diproses',
  'Dikemas Rapi',
  'Dikirim Ekspedisi',
  'Selesai',
];

export const ALL_ORDER_STATUSES: OrderStatus[] = [
  'Menunggu Konfirmasi',
  'Diproses',
  'Dikemas Rapi',
  'Dikirim Ekspedisi',
  'Selesai',
  'Dibatalkan',
  'Pengajuan Retur',
  'Diretur (Dana Dikembalikan)',
];

export const RETURN_REASONS: ReturnReason[] = [
  'Berubah Pikiran / Ingin Batal',
  'Ukuran Tidak Sesuai',
  'Cacat Tidak Tercatat',
  'Barang Tidak Sesuai Foto',
  'Lainnya',
];

export const SELL_STATUS_FLOW: SellSubmissionStatus[] = [
  'Menunggu Kurasi',
  'Disetujui',
  'Dibeli Tim',
];

export const SHIPPING_AREAS: ShippingArea[] = [
  'Surabaya & Sidoarjo',
  'Jawa Timur',
  'Pulau Jawa',
  'Luar Jawa',
];

export const SHIPPING_COURIERS: ShippingCourier[] = [
  'Ambil di Tempat / COD',
  'J&T Reguler',
  'JNE REG',
  'SiCepat BEST',
];

const SHIPPING_RATES: Record<ShippingArea, Record<ShippingCourier, number>> = {
  'Surabaya & Sidoarjo': {
    'Ambil di Tempat / COD': 0,
    'J&T Reguler': 8000,
    'JNE REG': 10000,
    'SiCepat BEST': 12000,
  },
  'Jawa Timur': {
    'Ambil di Tempat / COD': 0,
    'J&T Reguler': 12000,
    'JNE REG': 14000,
    'SiCepat BEST': 16000,
  },
  'Pulau Jawa': {
    'Ambil di Tempat / COD': 0,
    'J&T Reguler': 18000,
    'JNE REG': 20000,
    'SiCepat BEST': 23000,
  },
  'Luar Jawa': {
    'Ambil di Tempat / COD': 0,
    'J&T Reguler': 32000,
    'JNE REG': 35000,
    'SiCepat BEST': 40000,
  },
};

export function isCourierAvailableForArea(
  area: ShippingArea,
  courier: ShippingCourier
): boolean {
  if (courier === 'Ambil di Tempat / COD') {
    return area === 'Surabaya & Sidoarjo';
  }
  return true;
}

export function calculateShippingCost(
  area: ShippingArea,
  courier: ShippingCourier
): number {
  const effectiveCourier = isCourierAvailableForArea(area, courier)
    ? courier
    : 'J&T Reguler';
  return SHIPPING_RATES[area][effectiveCourier];
}

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rp${safe.toLocaleString('id-ID')}`;
}

export function filterProducts(
  products: Product[],
  criteria: ProductFilterCriteria
): Product[] {
  const query = criteria.search.trim().toLowerCase();

  return products.filter((item) => {
    if (criteria.weeklyDropOnly && !item.weeklyDrop) {
      return false;
    }

    if (query) {
      const matchesName = item.name.toLowerCase().includes(query);
      const matchesBrand = item.brand.toLowerCase().includes(query);
      const matchesCategory = item.category.toLowerCase().includes(query);
      if (!matchesName && !matchesBrand && !matchesCategory) {
        return false;
      }
    }

    if (criteria.category !== 'Semua' && item.category !== criteria.category) {
      return false;
    }

    if (
      criteria.availability !== 'Semua' &&
      item.stockStatus !== criteria.availability
    ) {
      return false;
    }

    if (criteria.size !== 'Semua' && item.size !== criteria.size) {
      return false;
    }

    if (criteria.condition !== 'Semua' && item.condition !== criteria.condition) {
      return false;
    }

    if (criteria.priceRange === 'under50' && item.price >= 50000) {
      return false;
    }
    if (
      criteria.priceRange === '50to75' &&
      (item.price < 50000 || item.price > 75000)
    ) {
      return false;
    }
    if (criteria.priceRange === 'over75' && item.price <= 75000) {
      return false;
    }

    return true;
  });
}

export function calculateCartTotals(
  cartItems: Product[],
  promoInput: string,
  shippingCost = 0
): {
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  total: number;
  isPromoValid: boolean;
  appliedCode: string | undefined;
} {
  const subtotal = cartItems.reduce((sum, item) => sum + item.price, 0);
  const normalizedCode = promoInput.trim().toUpperCase();
  const isPromoValid = normalizedCode === PROMO_CODE_REWEAR15 && subtotal > 0;
  const discountAmount = isPromoValid
    ? Math.round(subtotal * PROMO_DISCOUNT_RATE)
    : 0;
  const safeShipping =
    subtotal > 0 && Number.isFinite(shippingCost) && shippingCost > 0
      ? Math.round(shippingCost)
      : 0;
  const total = Math.max(0, subtotal - discountAmount) + safeShipping;

  return {
    subtotal,
    discountAmount,
    shippingCost: safeShipping,
    total,
    isPromoValid,
    appliedCode: isPromoValid ? PROMO_CODE_REWEAR15 : undefined,
  };
}

export function filterOrdersByStatus(
  orders: Order[],
  statusFilter: OrderStatus | 'Semua'
): Order[] {
  if (statusFilter === 'Semua') return orders;
  return orders.filter((order) => order.status === statusFilter);
}

export function getOrdersForAccount(
  orders: Order[],
  currentUser: AuthUser | null
): Order[] {
  if (!currentUser) {
    return [];
  }
  const normalizedEmail = currentUser.email.toLowerCase();
  const isDemoBuyer = normalizedEmail === 'pembeli@rewear.id';
  return orders.filter((o) => {
    if (o.userId === currentUser.id) return true;
    if (o.customerEmail && o.customerEmail.toLowerCase() === normalizedEmail) {
      return true;
    }
    return isDemoBuyer && !o.userId && !o.customerEmail;
  });
}

export function getSellSubmissionsForAccount(
  submissions: SellSubmission[],
  currentUser: AuthUser | null
): SellSubmission[] {
  if (!currentUser) {
    return [];
  }
  const normalizedEmail = currentUser.email.toLowerCase();
  const isDemoBuyer = normalizedEmail === 'pembeli@rewear.id';
  return submissions.filter((s) => {
    if (s.userId === currentUser.id) return true;
    if (s.sellerEmail && s.sellerEmail.toLowerCase() === normalizedEmail) {
      return true;
    }
    return isDemoBuyer && !s.userId && !s.sellerEmail;
  });
}

export function getWishlistIdsForAccount(
  wishlistsByUser: Record<string, string[]>,
  currentUser: AuthUser | null
): string[] {
  if (!currentUser) {
    return [];
  }
  return wishlistsByUser[currentUser.id] || [];
}

export function calculateSellCashback(
  quantity: number,
  currentSupplierCount: number
): number {
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return 0;
  }
  if (currentSupplierCount >= EARLY_SUPPLIER_LIMIT) {
    return 0;
  }
  return Math.floor(quantity) * CASHBACK_PER_PIECE;
}

export function canCancelOrder(status: OrderStatus): boolean {
  return status === 'Menunggu Konfirmasi';
}

export function isOrderConfirmedNotCancellable(status: OrderStatus): boolean {
  return (
    status === 'Diproses' ||
    status === 'Dikemas Rapi' ||
    status === 'Dikirim Ekspedisi'
  );
}

export function canRequestReturn(status: OrderStatus): boolean {
  return status === 'Selesai';
}

export function restoreProductsStockForOrder(
  products: Product[],
  order: Order
): Product[] {
  const restoredIds = new Set(order.items.map((item) => item.productId));
  return products.map((product) =>
    restoredIds.has(product.id)
      ? { ...product, stockStatus: 'Ready' }
      : product
  );
}

export function getNextOrderStatus(current: OrderStatus): OrderStatus | null {
  const idx = ORDER_STATUS_FLOW.indexOf(current);
  if (idx === -1 || idx >= ORDER_STATUS_FLOW.length - 1) {
    return null;
  }
  return ORDER_STATUS_FLOW[idx + 1];
}

export function getNextSellStatus(
  current: SellSubmissionStatus
): SellSubmissionStatus | null {
  const idx = SELL_STATUS_FLOW.indexOf(current);
  if (idx === -1 || idx >= SELL_STATUS_FLOW.length - 1) {
    return null;
  }
  return SELL_STATUS_FLOW[idx + 1];
}

export function getAverageRating(reviews: { rating: number }[]): number {
  if (reviews.length === 0) return 0;
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  return Number((sum / reviews.length).toFixed(1));
}

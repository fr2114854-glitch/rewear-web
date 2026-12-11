import type {
  OrderStatus,
  Product,
  ProductFilterCriteria,
  SellSubmissionStatus,
} from '../types';

export const PROMO_CODE_REWEAR15 = 'REWEAR15';
export const PROMO_DISCOUNT_RATE = 0.15;
export const CASHBACK_PER_PIECE = 5000;
export const EARLY_SUPPLIER_LIMIT = 30;

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  'Diproses',
  'Dikemas Rapi',
  'Dikirim Ekspedisi',
  'Selesai',
];

export const SELL_STATUS_FLOW: SellSubmissionStatus[] = [
  'Menunggu Kurasi',
  'Disetujui',
  'Dibeli Tim',
];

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
  promoInput: string
): {
  subtotal: number;
  discountAmount: number;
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
  const total = Math.max(0, subtotal - discountAmount);

  return {
    subtotal,
    discountAmount,
    total,
    isPromoValid,
    appliedCode: isPromoValid ? PROMO_CODE_REWEAR15 : undefined,
  };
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

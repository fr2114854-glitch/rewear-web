import {
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_SELL_SUBMISSIONS,
} from '../data/seedData';
import type { Order, Product, SellSubmission, UserRole } from '../types';

const STORAGE_KEYS = {
  products: 'rewear_products_v1',
  cartIds: 'rewear_cart_ids_v1',
  orders: 'rewear_orders_v1',
  sellSubmissions: 'rewear_sell_submissions_v1',
  role: 'rewear_active_role_v1',
  promoDismissed: 'rewear_promo_dismissed_v1',
};

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadProducts(): Product[] {
  const stored = safeReadJson<Product[]>(STORAGE_KEYS.products, SEED_PRODUCTS);
  const seedPolo = SEED_PRODUCTS.find((p) => p.id === 'rw-06');
  const seedTote = SEED_PRODUCTS.find((p) => p.id === 'rw-10');
  const mapped = stored.map((item) => {
    if (item.id === 'rw-06' && seedPolo) {
      const hasOldCustomText = item.honestConditionNote.startsWith('Size L\nP : 69');
      return {
        ...item,
        imageUrl: item.imageUrl || seedPolo.imageUrl,
        honestConditionNote: hasOldCustomText
          ? seedPolo.honestConditionNote
          : item.honestConditionNote,
      };
    }
    return item;
  });
  if (seedTote && !mapped.some((item) => item.id === 'rw-10')) {
    return [...mapped, seedTote];
  }
  return mapped;
}

export function saveProducts(products: Product[]): void {
  safeWriteJson(STORAGE_KEYS.products, products);
}

export function loadCartIds(): string[] {
  return safeReadJson<string[]>(STORAGE_KEYS.cartIds, []);
}

export function saveCartIds(ids: string[]): void {
  safeWriteJson(STORAGE_KEYS.cartIds, ids);
}

export function loadOrders(): Order[] {
  return safeReadJson<Order[]>(STORAGE_KEYS.orders, SEED_ORDERS);
}

export function saveOrders(orders: Order[]): void {
  safeWriteJson(STORAGE_KEYS.orders, orders);
}

export function loadSellSubmissions(): SellSubmission[] {
  return safeReadJson<SellSubmission[]>(
    STORAGE_KEYS.sellSubmissions,
    SEED_SELL_SUBMISSIONS
  );
}

export function saveSellSubmissions(submissions: SellSubmission[]): void {
  safeWriteJson(STORAGE_KEYS.sellSubmissions, submissions);
}

export function loadRole(): UserRole {
  const saved = safeReadJson<UserRole>(STORAGE_KEYS.role, 'Pembeli');
  if (
    saved === 'Pembeli' ||
    saved === 'Pemasok Baju' ||
    saved === 'Admin Tim ReWear'
  ) {
    return saved;
  }
  return 'Pembeli';
}

export function saveRole(role: UserRole): void {
  safeWriteJson(STORAGE_KEYS.role, role);
}

export function loadPromoDismissed(): boolean {
  return safeReadJson<boolean>(STORAGE_KEYS.promoDismissed, false);
}

export function savePromoDismissed(dismissed: boolean): void {
  safeWriteJson(STORAGE_KEYS.promoDismissed, dismissed);
}

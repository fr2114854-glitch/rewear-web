import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  calculateSellCashback,
  calculateShippingCost,
  canCancelOrder,
  canRequestReturn,
  filterOrdersByStatus,
  filterProducts,
  formatRupiah,
  getAverageRating,
  getNextOrderStatus,
  getNextSellStatus,
  getOrdersForAccount,
  getSellSubmissionsForAccount,
  getWishlistIdsForAccount,
  isCourierAvailableForArea,
  isOrderConfirmedNotCancellable,
  restoreProductsStockForOrder,
} from './storeLogic';
import type { AuthUser, Order, Product, SellSubmission } from '../types';

const sampleProducts: Product[] = [
  {
    id: 'p1',
    name: 'Kemeja Linen Sage Oversized',
    brand: 'Uniqlo',
    category: 'Atasan',
    size: 'L',
    condition: 'Like New 95%',
    price: 68000,
    stockStatus: 'Ready',
    chestWidthCm: 56,
    lengthCm: 72,
    honestConditionNote: 'Sudah di-laundry & steam, tanpa noda.',
    weeklyDrop: true,
    reviews: [],
  },
  {
    id: 'p2',
    name: 'Kulot Linen Lipit Warm Oat',
    brand: 'This Is April',
    category: 'Bawahan',
    size: 'M',
    condition: 'Very Good 90%',
    price: 45000,
    stockStatus: 'Ready',
    chestWidthCm: 38,
    lengthCm: 92,
    honestConditionNote: 'Kancing lengkap, lipatan rapi.',
    weeklyDrop: false,
    reviews: [],
  },
  {
    id: 'p3',
    name: 'Jaket Denim Vintage Wash',
    brand: "Levi's",
    category: 'Outerwear',
    size: 'XXL',
    condition: 'Good 85%',
    price: 85000,
    stockStatus: 'Sold',
    chestWidthCm: 62,
    lengthCm: 67,
    honestConditionNote: 'Fading natural di bagian siku.',
    weeklyDrop: false,
    reviews: [],
  },
];

test('formatRupiah formats Indonesian currency cleanly', () => {
  assert.equal(formatRupiah(60000), 'Rp60.000');
  assert.equal(formatRupiah(0), 'Rp0');
});

test('filterProducts filters by search, category, availability, size, condition, price range, and weeklyDrop', () => {
  const bySearch = filterProducts(sampleProducts, {
    search: 'uniqlo',
    category: 'Semua',
    availability: 'Semua',
    size: 'Semua',
    condition: 'Semua',
    priceRange: 'Semua',
  });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].id, 'p1');

  const byPriceUnder50 = filterProducts(sampleProducts, {
    search: '',
    category: 'Semua',
    availability: 'Ready',
    size: 'Semua',
    condition: 'Semua',
    priceRange: 'under50',
  });
  assert.equal(byPriceUnder50.length, 1);
  assert.equal(byPriceUnder50[0].id, 'p2');

  const byOuterwearSold = filterProducts(sampleProducts, {
    search: '',
    category: 'Outerwear',
    availability: 'Sold',
    size: 'XXL',
    condition: 'Good 85%',
    priceRange: 'over75',
  });
  assert.equal(byOuterwearSold.length, 1);
  assert.equal(byOuterwearSold[0].id, 'p3');

  const byWeeklyDrop = filterProducts(sampleProducts, {
    search: '',
    category: 'Semua',
    availability: 'Semua',
    size: 'Semua',
    condition: 'Semua',
    priceRange: 'Semua',
    weeklyDropOnly: true,
  });
  assert.equal(byWeeklyDrop.length, 1);
  assert.equal(byWeeklyDrop[0].id, 'p1');
});

test('calculateCartTotals computes subtotal, REWEAR15 discount, and shippingCost accurately', () => {
  const noPromo = calculateCartTotals([sampleProducts[0], sampleProducts[1]], '');
  assert.equal(noPromo.subtotal, 113000);
  assert.equal(noPromo.discountAmount, 0);
  assert.equal(noPromo.shippingCost, 0);
  assert.equal(noPromo.total, 113000);
  assert.equal(noPromo.isPromoValid, false);

  const withPromoAndOngkir = calculateCartTotals(
    [sampleProducts[0], sampleProducts[1]],
    ' rewear15 ',
    14000
  );
  assert.equal(withPromoAndOngkir.subtotal, 113000);
  assert.equal(withPromoAndOngkir.discountAmount, 16950);
  assert.equal(withPromoAndOngkir.shippingCost, 14000);
  assert.equal(withPromoAndOngkir.total, 110050);
  assert.equal(withPromoAndOngkir.isPromoValid, true);
  assert.equal(withPromoAndOngkir.appliedCode, 'REWEAR15');
});

test('shipping cost calculation handles area and courier rules', () => {
  assert.equal(
    isCourierAvailableForArea('Surabaya & Sidoarjo', 'Ambil di Tempat / COD'),
    true
  );
  assert.equal(
    isCourierAvailableForArea('Pulau Jawa', 'Ambil di Tempat / COD'),
    false
  );
  assert.equal(
    calculateShippingCost('Surabaya & Sidoarjo', 'Ambil di Tempat / COD'),
    0
  );
  assert.equal(calculateShippingCost('Jawa Timur', 'JNE REG'), 14000);
  assert.equal(calculateShippingCost('Luar Jawa', 'SiCepat BEST'), 40000);
});

test('filterOrdersByStatus filters orders cleanly', () => {
  const orders: Order[] = [
    {
      id: '1',
      customerName: 'A',
      whatsapp: '0812',
      shippingAddress: 'Sby',
      items: [],
      subtotal: 60000,
      discountAmount: 0,
      total: 60000,
      status: 'Diproses',
      createdAt: '2026-12-10',
    },
    {
      id: '2',
      customerName: 'B',
      whatsapp: '0813',
      shippingAddress: 'Sda',
      items: [],
      subtotal: 70000,
      discountAmount: 0,
      total: 70000,
      status: 'Selesai',
      createdAt: '2026-12-11',
    },
  ];
  assert.equal(filterOrdersByStatus(orders, 'Semua').length, 2);
  assert.equal(filterOrdersByStatus(orders, 'Selesai').length, 1);
  assert.equal(filterOrdersByStatus(orders, 'Dikirim Ekspedisi').length, 0);
});

test('getOrdersForAccount hides all orders for guests and isolates new users while preserving demo seed orders', () => {
  const demoUser: AuthUser = {
    id: 'usr-demo-1',
    fullName: 'Nadia Kusuma',
    email: 'pembeli@rewear.id',
    whatsapp: '0812',
    password: '123456',
    role: 'Pembeli',
    createdAt: '2026-12-01',
  };
  const newUser: AuthUser = {
    id: 'usr-new-2',
    fullName: 'Budi Santoso',
    email: 'budi@example.com',
    whatsapp: '0855',
    password: '123456',
    role: 'Pembeli',
    createdAt: '2026-12-17',
  };
  const brandNewUser: AuthUser = {
    id: 'usr-new-3',
    fullName: 'Siti Aminah',
    email: 'siti@example.com',
    whatsapp: '0877',
    password: '123456',
    role: 'Pembeli',
    createdAt: '2026-12-17',
  };
  const orders: Order[] = [
    {
      id: 'seed-1',
      customerName: 'Aulia',
      whatsapp: '0812',
      shippingAddress: 'Sby',
      items: [],
      subtotal: 60000,
      discountAmount: 0,
      total: 60000,
      status: 'Selesai',
      createdAt: '2026-12-07',
    },
    {
      id: 'ord-new-1',
      userId: 'usr-new-2',
      customerEmail: 'budi@example.com',
      customerName: 'Budi Santoso',
      whatsapp: '0855',
      shippingAddress: 'Malang',
      items: [],
      subtotal: 70000,
      discountAmount: 0,
      total: 70000,
      status: 'Diproses',
      createdAt: '2026-12-17',
    },
  ];
  assert.equal(getOrdersForAccount(orders, null).length, 0);
  assert.equal(getOrdersForAccount(orders, demoUser).length, 1);
  assert.equal(getOrdersForAccount(orders, demoUser)[0].id, 'seed-1');
  assert.equal(getOrdersForAccount(orders, newUser).length, 1);
  assert.equal(getOrdersForAccount(orders, newUser)[0].id, 'ord-new-1');
  assert.equal(getOrdersForAccount(orders, brandNewUser).length, 0);
});

test('getSellSubmissionsForAccount and getWishlistIdsForAccount enforce per-account privacy', () => {
  const demoUser: AuthUser = {
    id: 'usr-demo-1',
    fullName: 'Nadia Kusuma',
    email: 'pembeli@rewear.id',
    whatsapp: '0812',
    password: '123456',
    role: 'Pembeli',
    createdAt: '2026-12-01',
  };
  const newUser: AuthUser = {
    id: 'usr-new-2',
    fullName: 'Budi Santoso',
    email: 'budi@example.com',
    whatsapp: '0855',
    password: '123456',
    role: 'Pemasok Baju',
    createdAt: '2026-12-17',
  };
  const submissions: SellSubmission[] = [
    {
      id: 'SELL-RW-101',
      sellerName: 'Keisya Putri',
      whatsapp: '0821',
      pickupAddress: 'Surabaya',
      pickupArea: 'Surabaya',
      clothingType: 'Kemeja',
      quantity: 3,
      estimatedCondition: 'Like New 95%',
      estimatedCashback: 15000,
      status: 'Disetujui',
      submittedAt: '2026-12-08',
    },
    {
      id: 'SELL-RW-103',
      userId: 'usr-new-2',
      sellerEmail: 'budi@example.com',
      sellerName: 'Budi Santoso',
      whatsapp: '0855',
      pickupAddress: 'Sidoarjo',
      pickupArea: 'Sidoarjo',
      clothingType: 'Jaket',
      quantity: 2,
      estimatedCondition: 'Very Good 90%',
      estimatedCashback: 10000,
      status: 'Menunggu Kurasi',
      submittedAt: '2026-12-17',
    },
  ];
  assert.equal(getSellSubmissionsForAccount(submissions, null).length, 0);
  assert.equal(getSellSubmissionsForAccount(submissions, demoUser).length, 1);
  assert.equal(getSellSubmissionsForAccount(submissions, demoUser)[0].id, 'SELL-RW-101');
  assert.equal(getSellSubmissionsForAccount(submissions, newUser).length, 1);
  assert.equal(getSellSubmissionsForAccount(submissions, newUser)[0].id, 'SELL-RW-103');

  const wishlists = { 'usr-new-2': ['rw-01', 'rw-03'] };
  assert.deepEqual(getWishlistIdsForAccount(wishlists, null), []);
  assert.deepEqual(getWishlistIdsForAccount(wishlists, demoUser), []);
  assert.deepEqual(getWishlistIdsForAccount(wishlists, newUser), ['rw-01', 'rw-03']);
});

test('calculateSellCashback awards Rp5.000/piece for first 30 suppliers', () => {
  assert.equal(calculateSellCashback(4, 12), 20000);
  assert.equal(calculateSellCashback(4, 30), 0);
  assert.equal(calculateSellCashback(0, 5), 0);
});

test('status transitions and cancel/return eligibility follow ReWear workflows', () => {
  assert.equal(getNextOrderStatus('Menunggu Konfirmasi'), 'Diproses');
  assert.equal(getNextOrderStatus('Diproses'), 'Dikemas Rapi');
  assert.equal(getNextOrderStatus('Dikemas Rapi'), 'Dikirim Ekspedisi');
  assert.equal(getNextOrderStatus('Dikirim Ekspedisi'), 'Selesai');
  assert.equal(getNextOrderStatus('Selesai'), null);
  assert.equal(getNextOrderStatus('Dibatalkan'), null);
  assert.equal(getNextOrderStatus('Pengajuan Retur'), null);
  assert.equal(getNextOrderStatus('Diretur (Dana Dikembalikan)'), null);

  assert.equal(canCancelOrder('Menunggu Konfirmasi'), true);
  assert.equal(canCancelOrder('Diproses'), false);
  assert.equal(canCancelOrder('Selesai'), false);

  assert.equal(isOrderConfirmedNotCancellable('Diproses'), true);
  assert.equal(isOrderConfirmedNotCancellable('Dikemas Rapi'), true);
  assert.equal(isOrderConfirmedNotCancellable('Dikirim Ekspedisi'), true);
  assert.equal(isOrderConfirmedNotCancellable('Menunggu Konfirmasi'), false);
  assert.equal(isOrderConfirmedNotCancellable('Selesai'), false);

  assert.equal(canRequestReturn('Selesai'), true);
  assert.equal(canRequestReturn('Pengajuan Retur'), false);
  assert.equal(canRequestReturn('Dibatalkan'), false);

  assert.equal(getNextSellStatus('Menunggu Kurasi'), 'Disetujui');
  assert.equal(getNextSellStatus('Disetujui'), 'Dibeli Tim');
  assert.equal(getNextSellStatus('Dibeli Tim'), null);
});

test('restoreProductsStockForOrder returns purchased items back to Ready stock', () => {
  const soldCatalog: Product[] = sampleProducts.map((p) =>
    p.id === 'p1' ? { ...p, stockStatus: 'Sold' } : p
  );
  const cancelledOrder: Order = {
    id: 'ord-cancel-1',
    customerName: 'Budi',
    whatsapp: '0812',
    shippingAddress: 'Surabaya',
    items: [
      {
        productId: 'p1',
        productName: 'Kemeja Linen Sage Oversized',
        brand: 'Uniqlo',
        price: 68000,
        size: 'L',
        reviewed: false,
      },
    ],
    subtotal: 68000,
    discountAmount: 0,
    total: 68000,
    status: 'Dibatalkan',
    createdAt: '2026-12-17',
  };
  const restored = restoreProductsStockForOrder(soldCatalog, cancelledOrder);
  assert.equal(restored.find((p) => p.id === 'p1')?.stockStatus, 'Ready');
  assert.equal(restored.find((p) => p.id === 'p3')?.stockStatus, 'Sold');
});

test('getAverageRating calculates rounded average rating', () => {
  assert.equal(getAverageRating([]), 0);
  assert.equal(getAverageRating([{ rating: 5 }, { rating: 4 }]), 4.5);
});

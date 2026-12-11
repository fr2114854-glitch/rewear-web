import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  calculateSellCashback,
  filterProducts,
  formatRupiah,
  getAverageRating,
  getNextOrderStatus,
  getNextSellStatus,
} from './storeLogic';
import type { Product } from '../types';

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

test('calculateCartTotals computes subtotal and REWEAR15 15% discount accurately', () => {
  const noPromo = calculateCartTotals([sampleProducts[0], sampleProducts[1]], '');
  assert.equal(noPromo.subtotal, 113000);
  assert.equal(noPromo.discountAmount, 0);
  assert.equal(noPromo.total, 113000);
  assert.equal(noPromo.isPromoValid, false);

  const withPromo = calculateCartTotals(
    [sampleProducts[0], sampleProducts[1]],
    ' rewear15 '
  );
  assert.equal(withPromo.subtotal, 113000);
  assert.equal(withPromo.discountAmount, 16950);
  assert.equal(withPromo.total, 96050);
  assert.equal(withPromo.isPromoValid, true);
  assert.equal(withPromo.appliedCode, 'REWEAR15');
});

test('calculateSellCashback awards Rp5.000/piece for first 30 suppliers', () => {
  assert.equal(calculateSellCashback(4, 12), 20000);
  assert.equal(calculateSellCashback(4, 30), 0);
  assert.equal(calculateSellCashback(0, 5), 0);
});

test('status transitions follow required ReWear workflows', () => {
  assert.equal(getNextOrderStatus('Diproses'), 'Dikemas Rapi');
  assert.equal(getNextOrderStatus('Dikemas Rapi'), 'Dikirim Ekspedisi');
  assert.equal(getNextOrderStatus('Dikirim Ekspedisi'), 'Selesai');
  assert.equal(getNextOrderStatus('Selesai'), null);

  assert.equal(getNextSellStatus('Menunggu Kurasi'), 'Disetujui');
  assert.equal(getNextSellStatus('Disetujui'), 'Dibeli Tim');
  assert.equal(getNextSellStatus('Dibeli Tim'), null);
});

test('getAverageRating calculates rounded average rating', () => {
  assert.equal(getAverageRating([]), 0);
  assert.equal(getAverageRating([{ rating: 5 }, { rating: 4 }]), 4.5);
});

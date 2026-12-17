import {
  ChevronDown,
  ChevronUp,
  Heart,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { HERO_STUDIO_IMAGE } from '../data/seedData';
import type {
  AvailabilityFilter,
  ClothingCategory,
  ClothingSize,
  ConditionGrade,
  PriceRangeFilter,
  Product,
  ProductFilterCriteria,
} from '../types';
import { formatRupiah } from '../utils/storeLogic';
import { StudioGarmentVisual } from './StudioGarmentVisual';

interface CatalogViewProps {
  products: Product[];
  filteredProducts: Product[];
  filters: ProductFilterCriteria;
  onFilterChange: (next: ProductFilterCriteria) => void;
  onResetFilters: () => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  cartIds: string[];
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onGoToSell: () => void;
  promoDismissed: boolean;
  onDismissPromo: () => void;
}

const CATEGORIES: (ClothingCategory | 'Semua')[] = [
  'Semua',
  'Atasan',
  'Bawahan',
  'Outerwear',
  'Dress',
  'Aksesoris',
];

const AVAILABILITY_OPTIONS: { value: AvailabilityFilter; label: string }[] = [
  { value: 'Semua', label: 'All' },
  { value: 'Ready', label: 'Ready Stock' },
  { value: 'Sold', label: 'Sold Out' },
];

const CONDITIONS: (ConditionGrade | 'Semua')[] = [
  'Semua',
  'Like New 95%',
  'Very Good 90%',
  'Good 85%',
];

const SIZES: (ClothingSize | 'Semua')[] = [
  'Semua',
  'S',
  'M',
  'L',
  'XL',
  'XXL',
];

const PRICE_OPTIONS: { value: PriceRangeFilter; label: string }[] = [
  { value: 'Semua', label: 'All Prices' },
  { value: 'under50', label: 'Under Rp50.000' },
  { value: '50to75', label: 'Rp50.000 - Rp75.000' },
  { value: 'over75', label: 'Rp75.000+' },
];

export function CatalogView({
  products,
  filteredProducts,
  filters,
  onFilterChange,
  onResetFilters,
  onSelectProduct,
  onAddToCart,
  cartIds,
  wishlistIds,
  onToggleWishlist,
  onGoToSell,
  promoDismissed,
  onDismissPromo,
}: CatalogViewProps) {
  const [openSections, setOpenSections] = useState({
    categories: true,
    availability: true,
    condition: true,
    size: true,
    price: true,
  });
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const readyCount = products.filter((p) => p.stockStatus === 'Ready').length;
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.category !== 'Semua' ||
    filters.availability !== 'Semua' ||
    filters.size !== 'Semua' ||
    filters.condition !== 'Semua' ||
    filters.priceRange !== 'Semua' ||
    Boolean(filters.weeklyDropOnly);

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('katalog-grid');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="landing-home" className="space-y-0">
      {/* 1. Full-Screen 100vh Editorial Hero (Calle de Larache Inspired) */}
      <section className="relative h-screen min-h-[600px] max-h-[1040px] w-full overflow-hidden flex items-center justify-center">
        <img
          src={HERO_STUDIO_IMAGE}
          alt="Editorial lookbook studio pakaian preloved kurasi ReWear"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#1C241E]/60 via-[#1C241E]/40 to-[#1C241E]/75"
        />

        <div className="relative z-10 text-center px-6 max-w-3xl mx-auto flex flex-col items-center">
          <h1 className="font-display text-5xl sm:text-7xl lg:text-[5.5rem] font-bold tracking-[0.04em] text-white leading-none">
            REWEAR
          </h1>
          <p className="mt-4 text-xs sm:text-sm tracking-[0.3em] uppercase text-[#F2EFE8] font-medium">
            CURATED DOMESTIC PRELOVED
          </p>
          <button
            type="button"
            onClick={scrollToCatalog}
            className="mt-8 rounded-none border border-white bg-black/30 hover:bg-white hover:text-[#1C241E] text-white px-9 py-3.5 text-xs font-semibold tracking-[0.22em] uppercase transition-colors cursor-pointer"
          >
            SHOP HERE
          </button>
        </div>

        <div className="absolute inset-x-0 bottom-6 z-10 px-6 flex justify-center">
          <p className="text-[11px] tracking-[0.18em] uppercase text-[#EFECE6]/90 text-center">
            100% Curated & Washed · {readyCount} Koleksi Ready · Rata-rata
            Rp60.000/potong
          </p>
        </div>
      </section>

      {/* Slim Promo Bar */}
      {!promoDismissed && (
        <div className="bg-[#334B3B] text-[#FAF9F6] px-4 py-2 text-xs flex items-center justify-between gap-3">
          <div className="w-5 shrink-0 hidden sm:block" />
          <p className="text-center font-medium">
            <span className="hidden sm:inline">
              Weekly Drop · Diskon 15% untuk 100 Pembeli Pertama — Kode:{' '}
            </span>
            <span className="sm:hidden">
              Weekly Drop · Diskon 15% · Kode:{' '}
            </span>
            <span className="font-mono font-semibold underline underline-offset-2">
              REWEAR15
            </span>
          </p>
          <button
            type="button"
            onClick={onDismissPromo}
            aria-label="Tutup banner promo"
            className="p-1 text-[#FAF9F6]/80 hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 2. 2-Column Featured Catalog (Sidebar Filter + 3-4 Col Vertical Product Grid) */}
      <section
        id="katalog-grid"
        className="scroll-mt-16 mx-auto max-w-7xl px-4 sm:px-6 pt-12 pb-16 space-y-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E0D8] pb-5">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#4A6B53]">
              {filters.weeklyDropOnly
                ? 'Kurasi Weekly Drop'
                : 'Featured Products'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1C241E] mt-1">
              {filters.weeklyDropOnly
                ? 'Koleksi Weekly Drop Minggu Ini'
                : 'Semua Koleksi Terkurasi'}
            </h2>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <p className="text-xs sm:text-sm text-[#5A625B] tabular-nums">
              Menampilkan {filteredProducts.length} dari {products.length} item
            </p>
            <button
              type="button"
              onClick={() => setMobileFilterOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D8D3C8] bg-white text-xs font-semibold text-[#1C241E]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filter</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10 items-start">
          {/* Left Minimalist Accordion Sidebar Filter */}
          <aside
            aria-label="Filter koleksi pakaian"
            className={`w-full lg:w-64 shrink-0 space-y-5 ${
              mobileFilterOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            {/* Quick Search */}
            <div className="relative">
              <label htmlFor="catalog-search" className="sr-only">
                Cari nama pakaian atau merek
              </label>
              <Search className="h-3.5 w-3.5 text-[#6B736C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="catalog-search"
                type="text"
                value={filters.search}
                onChange={(e) =>
                  onFilterChange({ ...filters, search: e.target.value })
                }
                placeholder="Cari nama atau merek..."
                className="w-full h-9 pl-9 pr-3 border border-[#D8D3C8] bg-white text-xs text-[#1C241E] placeholder:text-[#848C85] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="w-full flex items-center justify-between px-3 py-2 bg-[#F2EFE8] border border-[#E4E0D8] text-xs font-semibold text-[#334B3B] hover:bg-[#EAE5DB] transition-colors cursor-pointer"
              >
                <span>Reset Semua Filter</span>
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}

            {/* Accordion 1: Categories */}
            <div className="border-t border-[#E4E0D8] pt-3.5">
              <button
                type="button"
                onClick={() => toggleSection('categories')}
                aria-expanded={openSections.categories}
                className="w-full flex items-center justify-between text-xs font-semibold tracking-[0.12em] uppercase text-[#1C241E] py-1 cursor-pointer"
              >
                <span>Categories</span>
                {openSections.categories ? (
                  <ChevronUp className="h-3.5 w-3.5 text-[#666F67]" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 text-[#666F67]" />
                )}
              </button>
              {openSections.categories && (
                <ul className="mt-2.5 space-y-1.5">
                  {CATEGORIES.map((category) => {
                    const active = filters.category === category;
                    return (
                      <li key={category}>
                        <button
                          type="button"
                          onClick={() =>
                            onFilterChange({ ...filters, category })
                          }
                          className={`w-full text-left text-xs py-1 transition-colors cursor-pointer ${
                            active
                              ? 'font-semibold text-[#1C241E] underline underline-offset-4 decoration-[#334B3B]'
                              : 'text-[#5A625B] hover:text-[#1C241E]'
                          }`}
                        >
                          {category === 'Semua' ? 'All Categories' : category}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Accordion 2: Availability */}
            <div className="border-t border-[#E4E0D8] pt-3.5">
              <button
                type="button"
                onClick={() => toggleSection('availability')}
                aria-expanded={openSections.availability}
                className="w-full flex items-center justify-between text-xs font-semibold tracking-[0.12em] uppercase text-[#1C241E] py-1 cursor-pointer"
              >
                <span>Availability</span>
                {openSections.availability ? (
                  <ChevronUp className="h-3.5 w-3.5 text-[#666F67]" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 text-[#666F67]" />
                )}
              </button>
              {openSections.availability && (
                <ul className="mt-2.5 space-y-1.5">
                  {AVAILABILITY_OPTIONS.map((opt) => {
                    const active = filters.availability === opt.value;
                    return (
                      <li key={opt.value}>
                        <button
                          type="button"
                          onClick={() =>
                            onFilterChange({
                              ...filters,
                              availability: opt.value,
                            })
                          }
                          className={`w-full text-left text-xs py-1 transition-colors cursor-pointer ${
                            active
                              ? 'font-semibold text-[#1C241E] underline underline-offset-4 decoration-[#334B3B]'
                              : 'text-[#5A625B] hover:text-[#1C241E]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Accordion 3: Condition Grade */}
            <div className="border-t border-[#E4E0D8] pt-3.5">
              <button
                type="button"
                onClick={() => toggleSection('condition')}
                aria-expanded={openSections.condition}
                className="w-full flex items-center justify-between text-xs font-semibold tracking-[0.12em] uppercase text-[#1C241E] py-1 cursor-pointer"
              >
                <span>Condition Grade</span>
                {openSections.condition ? (
                  <ChevronUp className="h-3.5 w-3.5 text-[#666F67]" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 text-[#666F67]" />
                )}
              </button>
              {openSections.condition && (
                <ul className="mt-2.5 space-y-1.5">
                  {CONDITIONS.map((cond) => {
                    const active = filters.condition === cond;
                    return (
                      <li key={cond}>
                        <button
                          type="button"
                          onClick={() =>
                            onFilterChange({ ...filters, condition: cond })
                          }
                          className={`w-full text-left text-xs py-1 transition-colors cursor-pointer ${
                            active
                              ? 'font-semibold text-[#1C241E] underline underline-offset-4 decoration-[#334B3B]'
                              : 'text-[#5A625B] hover:text-[#1C241E]'
                          }`}
                        >
                          {cond === 'Semua' ? 'All Grades' : cond}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Accordion 4: Size */}
            <div className="border-t border-[#E4E0D8] pt-3.5">
              <button
                type="button"
                onClick={() => toggleSection('size')}
                aria-expanded={openSections.size}
                className="w-full flex items-center justify-between text-xs font-semibold tracking-[0.12em] uppercase text-[#1C241E] py-1 cursor-pointer"
              >
                <span>Size</span>
                {openSections.size ? (
                  <ChevronUp className="h-3.5 w-3.5 text-[#666F67]" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 text-[#666F67]" />
                )}
              </button>
              {openSections.size && (
                <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                  {SIZES.map((s) => {
                    const active = filters.size === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => onFilterChange({ ...filters, size: s })}
                        className={`py-1.5 text-xs font-mono border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#334B3B] text-white border-[#334B3B]'
                            : 'bg-white text-[#4E564F] border-[#D8D3C8] hover:border-[#334B3B]'
                        }`}
                      >
                        {s === 'Semua' ? 'All' : s}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Accordion 5: Price Range */}
            <div className="border-t border-[#E4E0D8] pt-3.5">
              <button
                type="button"
                onClick={() => toggleSection('price')}
                aria-expanded={openSections.price}
                className="w-full flex items-center justify-between text-xs font-semibold tracking-[0.12em] uppercase text-[#1C241E] py-1 cursor-pointer"
              >
                <span>Price Range</span>
                {openSections.price ? (
                  <ChevronUp className="h-3.5 w-3.5 text-[#666F67]" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 text-[#666F67]" />
                )}
              </button>
              {openSections.price && (
                <ul className="mt-2.5 space-y-1.5">
                  {PRICE_OPTIONS.map((opt) => {
                    const active = filters.priceRange === opt.value;
                    return (
                      <li key={opt.value}>
                        <button
                          type="button"
                          onClick={() =>
                            onFilterChange({
                              ...filters,
                              priceRange: opt.value,
                            })
                          }
                          className={`w-full text-left text-xs py-1 transition-colors cursor-pointer ${
                            active
                              ? 'font-semibold text-[#1C241E] underline underline-offset-4 decoration-[#334B3B]'
                              : 'text-[#5A625B] hover:text-[#1C241E]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>

          {/* Right Product Grid (3-4 Columns Vertical 3:4 Studio Cards) */}
          <div className="flex-1 w-full">
            {filteredProducts.length === 0 ? (
              <div className="border border-[#E4E0D8] bg-white p-10 text-center space-y-3">
                <p className="font-display text-lg font-semibold text-[#1C241E]">
                  Belum ada pakaian yang cocok dengan filter ini
                </p>
                <p className="text-sm text-[#5A625B] max-w-md mx-auto">
                  Ubah kata kunci pencarian, ukuran, atau reset filter untuk
                  melihat seluruh koleksi preloved kami.
                </p>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 bg-[#334B3B] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#273B2E] transition-colors cursor-pointer"
                >
                  Reset Filter
                </button>
              </div>
            ) : (
              <div
                data-testid="product-grid"
                className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-9"
              >
                {filteredProducts.map((product) => {
                  const isSold = product.stockStatus === 'Sold';
                  const isInCart = cartIds.includes(product.id);
                  const isWishlisted = wishlistIds.includes(product.id);

                  return (
                    <article
                      key={product.id}
                      className="group flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F2EFE8]">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product.id)}
                            aria-label={`Lihat detail ${product.name}`}
                            className="h-full w-full text-left cursor-pointer block"
                          >
                            <StudioGarmentVisual
                              imageUrl={product.imageUrl}
                              illustrationKey={product.illustrationKey}
                              alt={`${product.name} merek ${product.brand}`}
                              className={
                                isSold
                                  ? 'opacity-70 grayscale-[25%] transition-transform duration-300 group-hover:scale-[1.03]'
                                  : 'transition-transform duration-300 group-hover:scale-[1.04]'
                              }
                            />
                            <span
                              className={`absolute top-2.5 left-2.5 px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${
                                isSold
                                  ? 'bg-[#1C241E]/90 text-white'
                                  : 'bg-[#FAF9F6]/92 text-[#334B3B]'
                              }`}
                            >
                              {isSold ? 'SOLD OUT' : '100% WASHED & CURATED'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleWishlist(product.id)}
                            aria-pressed={isWishlisted}
                            aria-label={
                              isWishlisted
                                ? `Hapus ${product.name} dari wishlist`
                                : `Simpan ${product.name} ke wishlist`
                            }
                            className={`absolute top-2 right-2 h-7 w-7 inline-flex items-center justify-center transition-colors cursor-pointer ${
                              isWishlisted
                                ? 'bg-[#334B3B] text-white'
                                : 'bg-[#FAF9F6]/85 text-[#4E564F] hover:text-[#1C241E] hover:bg-white'
                            }`}
                          >
                            <Heart
                              className={`h-3.5 w-3.5 ${
                                isWishlisted ? 'fill-current' : ''
                              }`}
                            />
                          </button>
                        </div>

                        <div className="pt-3 space-y-1">
                          <h3 className="text-xs sm:text-[13px] font-semibold text-[#1C241E] leading-snug">
                            <button
                              type="button"
                              onClick={() => onSelectProduct(product.id)}
                              className="text-left uppercase tracking-wide hover:text-[#4A6B53] transition-colors cursor-pointer"
                            >
                              {product.name}
                            </button>
                          </h3>
                          <p className="font-mono text-xs sm:text-sm font-medium text-[#334B3B] tabular-nums">
                            {formatRupiah(product.price)}
                          </p>
                          <p className="text-[11px] text-[#666F67] font-mono tabular-nums">
                            {product.brand} · {product.size} · LD{' '}
                            {product.chestWidthCm}/P {product.lengthCm} cm
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product.id)}
                          className="px-2.5 py-1.5 border border-[#D8D3C8] bg-white text-[11px] font-medium text-[#1C241E] hover:border-[#1C241E] transition-colors cursor-pointer"
                        >
                          Detail
                        </button>
                        <button
                          type="button"
                          disabled={isSold || isInCart}
                          onClick={() => onAddToCart(product)}
                          aria-label={`Tambah ${product.name} ke keranjang`}
                          className={`flex-1 py-1.5 px-2.5 text-[11px] font-semibold tracking-wide transition-colors whitespace-nowrap ${
                            isSold
                              ? 'bg-[#ECEAE4] text-[#848C85] cursor-not-allowed'
                              : isInCart
                                ? 'bg-[#E3EBE5] text-[#334B3B] cursor-default'
                                : 'bg-[#334B3B] text-[#FAF9F6] hover:bg-[#273B2E] cursor-pointer'
                          }`}
                        >
                          {isSold
                            ? 'Sold Out'
                            : isInCart
                              ? 'Di Keranjang'
                              : '+ Keranjang'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. About & Curation Standard Section */}
      <section
        id="about-rewear"
        className="scroll-mt-16 border-t border-[#E4E0D8] bg-[#F2EFE8] py-14 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#4A6B53]">
                Tentang Standar ReWear
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1C241E] text-balance">
                Preloved Terkurasi dengan Standar Studio & Kebersihan Penuh
              </h2>
              <p className="text-sm text-[#4E564F] leading-relaxed">
                Berbeda dengan marketplace biasa, tim ReWear membeli langsung
                pakaian layak pakai dari lemari mahasiswa dan profesional muda,
                lalu merawatnya sebelum siap kamu kenakan.
              </p>
            </div>
            <button
              type="button"
              onClick={onGoToSell}
              className="self-start md:self-auto px-6 py-3 bg-[#334B3B] text-[#FAF9F6] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#273B2E] transition-colors cursor-pointer whitespace-nowrap"
            >
              Sell to ReWear
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 border-t border-[#DFDBD2] pt-8">
            <div>
              <p className="text-sm font-semibold text-[#1C241E]">
                01. Laundry & Steam
              </p>
              <p className="text-xs text-[#5A625B] mt-1.5 leading-relaxed">
                Seluruh pakaian dicuci antiseptik dan di-steam uap hingga bebas
                bau apek sebelum dipotret.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1C241E]">
                02. Ukur Ulang Akurat
              </p>
              <p className="text-xs text-[#5A625B] mt-1.5 leading-relaxed">
                Lebar Dada (LD) dan Panjang dicatat manual dalam cm agar pas di
                badan tanpa menebak.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1C241E]">
                03. Foto Studio Mini
              </p>
              <p className="text-xs text-[#5A625B] mt-1.5 leading-relaxed">
                Pencahayaan netral tanpa filter warna berlebih, disertai catatan
                cacat jujur.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1C241E]">
                04. Bonus Cashback Pemasok
              </p>
              <p className="text-xs text-[#5A625B] mt-1.5 leading-relaxed">
                Pemasok awal area Surabaya & Sidoarjo mendapat bonus cashback
                Rp5.000/potong.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

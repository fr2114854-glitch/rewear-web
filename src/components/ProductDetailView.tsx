import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
} from 'lucide-react';
import type { Product } from '../types';
import { formatRupiah, getAverageRating } from '../utils/storeLogic';
import { StudioGarmentVisual } from './StudioGarmentVisual';

interface ProductDetailViewProps {
  product: Product;
  isInCart: boolean;
  isWishlisted: boolean;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onBack: () => void;
  onOpenCart: () => void;
}

export function ProductDetailView({
  product,
  isInCart,
  isWishlisted,
  onAddToCart,
  onToggleWishlist,
  onBack,
  onOpenCart,
}: ProductDetailViewProps) {
  const isSold = product.stockStatus === 'Sold';
  const avgRating = getAverageRating(product.reviews);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10 space-y-12">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#4E564F] hover:text-[#1C241E] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Katalog</span>
        </button>
      </div>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#E4E0D8] bg-[#F2EFE8]">
            <StudioGarmentVisual
              imageUrl={product.imageUrl}
              illustrationKey={product.illustrationKey}
              alt={`${product.name} tampak studio mini`}
            />
          </div>
          <p className="mt-3 text-xs text-[#666F67]">
            Foto studio mini asli oleh Tim Kurasi ReWear · Pencahayaan netral
            tanpa edit warna berlebih.
          </p>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2 border-b border-[#E4E0D8] pb-5">
            <p className="text-xs font-medium text-[#4A6B53]">
              {product.brand} · {product.category} · 100% Curated & Washed
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C241E] text-balance">
              {product.name}
            </h1>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="font-mono text-2xl font-bold text-[#1C241E] tabular-nums">
                {formatRupiah(product.price)}
              </p>
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-md border ${
                  isSold
                    ? 'bg-[#ECEAE4] text-[#666F67] border-[#D8D3C8]'
                    : 'bg-[#EAF0EB] text-[#334B3B] border-[#C9D9CD]'
                }`}
              >
                Status: {isSold ? 'Sold (Sudah Terjual)' : 'Ready (Stok 1/1)'}
              </span>
            </div>
          </div>

          {/* Measured Dimensions */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1C241E]">
              <Ruler className="h-4 w-4 text-[#4A6B53]" />
              <h2>Spesifikasi Ukuran Terukur Manual</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#F2EFE8] border border-[#E4E0D8] rounded-lg p-3">
                <p className="text-[11px] text-[#666F67]">Ukuran Tag</p>
                <p className="font-mono text-base font-semibold text-[#1C241E] mt-0.5">
                  {product.size}
                </p>
              </div>
              <div className="bg-[#F2EFE8] border border-[#E4E0D8] rounded-lg p-3">
                <p className="text-[11px] text-[#666F67]">Lebar Dada (LD)</p>
                <p className="font-mono text-base font-semibold text-[#1C241E] tabular-nums mt-0.5">
                  {product.chestWidthCm} cm
                </p>
              </div>
              <div className="bg-[#F2EFE8] border border-[#E4E0D8] rounded-lg p-3">
                <p className="text-[11px] text-[#666F67]">Panjang</p>
                <p className="font-mono text-base font-semibold text-[#1C241E] tabular-nums mt-0.5">
                  {product.lengthCm} cm
                </p>
              </div>
              <div className="bg-[#F2EFE8] border border-[#E4E0D8] rounded-lg p-3">
                <p className="text-[11px] text-[#666F67]">Grade Kondisi</p>
                <p className="text-sm font-semibold text-[#334B3B] mt-0.5">
                  {product.condition}
                </p>
              </div>
            </div>
          </div>

          {/* Honest Condition Note */}
          <div className="bg-white border border-[#E4E0D8] rounded-xl p-4 sm:p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1C241E]">
              <ShieldCheck className="h-4 w-4 text-[#4A6B53]" />
              <h2>Catatan Kondisi Jujur Tim ReWear</h2>
            </div>
            <p className="text-sm leading-relaxed text-[#4E564F]">
              {product.honestConditionNote}
            </p>
            <p className="text-xs text-[#666F67] pt-1 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#4A6B53]" />
              <span>
                Lolos QC 3 tahap: sortir bahan, laundry antiseptik, dan steam
                uap.
              </span>
            </p>
          </div>

          {/* Purchase CTA */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={isSold || isInCart}
              onClick={() => onAddToCart(product)}
              className={`flex-1 inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg text-sm font-semibold transition-colors ${
                isSold
                  ? 'bg-[#E4E0D8] text-[#7D857E] cursor-not-allowed'
                  : isInCart
                    ? 'bg-[#E3EBE5] text-[#334B3B] cursor-default'
                    : 'bg-[#334B3B] text-[#FAF9F6] hover:bg-[#273B2E] cursor-pointer'
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span>
                {isSold
                  ? 'Stok Habis (Sold)'
                  : isInCart
                    ? 'Sudah Ada di Keranjang'
                    : 'Tambah ke Keranjang'}
              </span>
            </button>

            {isInCart && (
              <button
                type="button"
                onClick={onOpenCart}
                className="h-12 px-5 rounded-lg border border-[#334B3B] text-sm font-semibold text-[#334B3B] hover:bg-[#EAF0EB] transition-colors cursor-pointer"
              >
                Lihat Keranjang
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-pressed={isWishlisted}
              aria-label={
                isWishlisted
                  ? `Hapus ${product.name} dari wishlist`
                  : `Simpan ${product.name} ke wishlist`
              }
              className={`h-12 px-4 rounded-lg border inline-flex items-center justify-center gap-2 text-sm font-semibold transition-colors cursor-pointer ${
                isWishlisted
                  ? 'border-[#334B3B] bg-[#EAF0EB] text-[#334B3B]'
                  : 'border-[#D8D3C8] bg-white text-[#1C241E] hover:border-[#1C241E]'
              }`}
            >
              <Heart
                className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`}
              />
              <span>{isWishlisted ? 'Disimpan' : 'Wishlist'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Buyer Reviews Section */}
      <section className="border-t border-[#E4E0D8] pt-10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1C241E]">
              Ulasan Pembeli ReWear
            </h2>
            <p className="text-sm text-[#5A625B] mt-0.5">
              Penilaian jujur dari pembeli setelah pesanan berstatus Selesai.
            </p>
          </div>

          {product.reviews.length > 0 && (
            <div className="flex items-center gap-2 bg-[#F2EFE8] border border-[#E4E0D8] px-4 py-2 rounded-lg">
              <Star className="h-4 w-4 fill-[#C98A2B] text-[#C98A2B]" />
              <span className="font-mono text-sm font-bold text-[#1C241E] tabular-nums">
                {avgRating} / 5.0
              </span>
              <span className="text-xs text-[#666F67] tabular-nums">
                ({product.reviews.length} ulasan)
              </span>
            </div>
          )}
        </div>

        {product.reviews.length === 0 ? (
          <div className="bg-[#F2EFE8] border border-[#E4E0D8] rounded-xl p-6 text-sm text-[#5A625B]">
            Belum ada ulasan untuk item ini. Setelah kamu checkout dan pesanan
            berstatus Selesai, kamu bisa menulis ulasan pertama!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {product.reviews.map((rev) => (
              <article
                key={rev.id}
                className="bg-white border border-[#E4E0D8] rounded-xl p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[#1C241E]">
                    {rev.authorName}
                  </p>
                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`Rating ${rev.rating} dari 5 bintang`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-3.5 w-3.5 ${
                          star <= rev.rating
                            ? 'fill-[#C98A2B] text-[#C98A2B]'
                            : 'text-[#D8D3C8]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-[#4E564F] leading-relaxed">
                  {rev.comment}
                </p>
                <p className="text-xs text-[#848C85] font-mono">
                  {rev.createdAt}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

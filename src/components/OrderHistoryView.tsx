import { CheckCircle2, Package, Star } from 'lucide-react';
import { useState } from 'react';
import type { Order } from '../types';
import { ORDER_STATUS_FLOW, formatRupiah } from '../utils/storeLogic';
import { StudioGarmentVisual } from './StudioGarmentVisual';

interface OrderHistoryViewProps {
  orders: Order[];
  isLoggedIn?: boolean;
  onGoLogin?: () => void;
  onSubmitReview: (payload: {
    orderId: string;
    productId: string;
    authorName: string;
    rating: number;
    comment: string;
  }) => void;
  onGoToCatalog: () => void;
}

export function OrderHistoryView({
  orders,
  isLoggedIn = true,
  onGoLogin,
  onSubmitReview,
  onGoToCatalog,
}: OrderHistoryViewProps) {
  const [reviewDrafts, setReviewDrafts] = useState<
    Record<string, { rating: number; comment: string; error?: string }>
  >({});

  const getDraft = (key: string) =>
    reviewDrafts[key] || { rating: 5, comment: '' };

  const updateDraft = (
    key: string,
    patch: Partial<{ rating: number; comment: string; error?: string }>
  ) => {
    setReviewDrafts((prev) => ({
      ...prev,
      [key]: { ...getDraft(key), ...patch },
    }));
  };

  const handleReviewSubmit = (
    orderId: string,
    productId: string,
    customerName: string
  ) => {
    const key = `${orderId}:${productId}`;
    const draft = getDraft(key);
    if (!draft.comment.trim()) {
      updateDraft(key, { error: 'Tulis ulasan singkat terlebih dahulu.' });
      return;
    }
    onSubmitReview({
      orderId,
      productId,
      authorName: customerName,
      rating: draft.rating,
      comment: draft.comment.trim(),
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E0D8] pb-5">
        <div>
          <p className="text-xs font-medium text-[#4A6B53]">
            Riwayat Transaksi Pembeli
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C241E] mt-1">
            Lacak Pesanan & Beri Ulasan
          </h1>
        </div>
        <p className="text-sm text-[#5A625B] tabular-nums">
          Total {orders.length} transaksi tercatat
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border border-[#E4E0D8] rounded-xl p-10 text-center space-y-3">
          <Package className="h-8 w-8 mx-auto text-[#666F67]" />
          <p className="font-display text-lg font-semibold text-[#1C241E]">
            {!isLoggedIn ? 'No Orders Found' : 'Belum ada riwayat pesanan'}
          </p>
          <p className="text-sm text-[#5A625B] max-w-md mx-auto">
            {!isLoggedIn
              ? 'Silakan login untuk melihat riwayat pesanan Anda.'
              : 'Yuk pilih pakaian preloved favoritmu di katalog dan gunakan kode REWEAR15 untuk diskon 15%.'}
          </p>
          {!isLoggedIn && onGoLogin ? (
            <button
              type="button"
              onClick={onGoLogin}
              className="mt-2 inline-flex items-center px-4 py-2 rounded-lg bg-[#334B3B] text-white text-xs font-semibold hover:bg-[#273B2E] transition-colors cursor-pointer"
            >
              Login ke Akun
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoToCatalog}
              className="mt-2 inline-flex items-center px-4 py-2 rounded-lg bg-[#334B3B] text-white text-xs font-semibold hover:bg-[#273B2E] transition-colors cursor-pointer"
            >
              Lihat Katalog
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6" data-testid="orders-list">
          {orders.map((order) => {
            const activeIdx = ORDER_STATUS_FLOW.indexOf(order.status);
            const isCompleted = order.status === 'Selesai';

            return (
              <article
                key={order.id}
                className="bg-white border border-[#E4E0D8] rounded-xl p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFECE6] pb-4">
                  <div>
                    <p className="font-mono text-xs text-[#666F67]">
                      {order.id} · {order.createdAt}
                    </p>
                    <h2 className="text-base font-semibold text-[#1C241E] mt-0.5">
                      Penerima: {order.customerName} ({order.whatsapp})
                    </h2>
                    <p className="text-xs text-[#5A625B] mt-0.5">
                      Alamat: {order.shippingAddress}
                    </p>
                    {(order.shippingArea || order.courier) && (
                      <p className="text-xs text-[#4A6B53] mt-0.5">
                        Pengiriman: {order.shippingArea || 'Surabaya & Sidoarjo'} ·{' '}
                        {order.courier || 'Ambil di Tempat / COD'} (Ongkir{' '}
                        {formatRupiah(order.shippingCost ?? 0)})
                      </p>
                    )}
                  </div>

                  <div className="text-right space-y-1">
                    <span
                      className={`inline-block text-xs font-semibold px-3 py-1 rounded border ${
                        isCompleted
                          ? 'bg-[#EAF0EB] text-[#334B3B] border-[#C9D9CD]'
                          : 'bg-[#F2EFE8] text-[#1C241E] border-[#D8D3C8]'
                      }`}
                    >
                      {order.status}
                    </span>
                    <p className="font-mono text-base font-bold text-[#1C241E] tabular-nums">
                      {formatRupiah(order.total)}
                    </p>
                    {order.promoCodeApplied && (
                      <p className="text-[11px] text-[#4A6B53]">
                        Promo {order.promoCodeApplied} (-
                        {formatRupiah(order.discountAmount)})
                      </p>
                    )}
                  </div>
                </div>

                {/* Delivery Progress or Cancel/Return Notice */}
                {order.status === 'Dibatalkan' ? (
                  <p className="text-xs text-[#8E2E1D] bg-[#FBF0EE] border border-[#DFB9B2] rounded-lg px-3.5 py-2.5">
                    Pesanan ini telah dibatalkan dan stok produk telah
                    dikembalikan ke katalog.
                  </p>
                ) : order.status === 'Pengajuan Retur' ||
                  order.status === 'Diretur (Dana Dikembalikan)' ? (
                  <p className="text-xs text-[#7D470A] bg-[#FEF5E6] border border-[#E8C98E] rounded-lg px-3.5 py-2.5">
                    Status Retur: {order.status}
                    {order.returnRequest
                      ? ` · Alasan: ${order.returnRequest.reason}`
                      : ''}
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {ORDER_STATUS_FLOW.map((step, idx) => {
                      const reached = idx <= activeIdx;
                      return (
                        <div key={step} className="space-y-1.5">
                          <div
                            className={`h-1.5 rounded-full ${
                              reached ? 'bg-[#334B3B]' : 'bg-[#E4E0D8]'
                            }`}
                          />
                          <p
                            className={`text-xs ${
                              reached
                                ? 'font-semibold text-[#1C241E]'
                                : 'text-[#848C85]'
                            }`}
                          >
                            {step}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Order Items + Review Form when Selesai */}
                <div className="space-y-3 pt-2">
                  {order.items.map((item) => {
                    const key = `${order.id}:${item.productId}`;
                    const draft = getDraft(key);

                    return (
                      <div
                        key={item.productId}
                        className="rounded-xl border border-[#EFECE6] bg-[#FAF9F6] p-4 space-y-3"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="h-14 w-16 rounded-lg overflow-hidden bg-[#F2EFE8] shrink-0 border border-[#E4E0D8]">
                            <StudioGarmentVisual
                              imageUrl={item.imageUrl}
                              illustrationKey={item.illustrationKey}
                              alt={item.productName}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] text-[#666F67]">
                              {item.brand} · Ukuran {item.size}
                            </p>
                            <p className="text-sm font-semibold text-[#1C241E] truncate">
                              {item.productName}
                            </p>
                          </div>
                          <p className="font-mono text-sm font-semibold text-[#1C241E] tabular-nums">
                            {formatRupiah(item.price)}
                          </p>
                        </div>

                        {isCompleted &&
                          (item.reviewed ? (
                            <p className="text-xs font-medium text-[#334B3B] flex items-center gap-1.5">
                              <CheckCircle2 className="h-4 w-4" />
                              <span>
                                Terima kasih! Ulasan kamu sudah dipublikasikan
                                di halaman produk.
                              </span>
                            </p>
                          ) : (
                            <div className="border-t border-[#E4E0D8] pt-3 space-y-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs font-semibold text-[#1C241E]">
                                  Beri Rating & Ulasan Produk
                                </p>
                                <div
                                  className="flex items-center gap-1"
                                  role="group"
                                  aria-label={`Pilih rating bintang untuk ${item.productName}`}
                                >
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() =>
                                        updateDraft(key, { rating: star })
                                      }
                                      aria-label={`${star} bintang`}
                                      className="p-0.5 cursor-pointer"
                                    >
                                      <Star
                                        className={`h-4 w-4 ${
                                          star <= draft.rating
                                            ? 'fill-[#C98A2B] text-[#C98A2B]'
                                            : 'text-[#C8C3B8]'
                                        }`}
                                      />
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div className="flex flex-col sm:flex-row gap-2">
                                <label
                                  htmlFor={`review-${key}`}
                                  className="sr-only"
                                >
                                  Ulasan untuk {item.productName}
                                </label>
                                <input
                                  id={`review-${key}`}
                                  type="text"
                                  value={draft.comment}
                                  onChange={(e) =>
                                    updateDraft(key, {
                                      comment: e.target.value,
                                      error: undefined,
                                    })
                                  }
                                  placeholder="Bagaimana kualitas bahan, ukuran, dan kebersihannya?"
                                  className="flex-1 h-9 px-3 rounded-lg border border-[#D8D3C8] bg-white text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleReviewSubmit(
                                      order.id,
                                      item.productId,
                                      order.customerName
                                    )
                                  }
                                  className="h-9 px-4 rounded-lg bg-[#334B3B] text-white text-xs font-semibold hover:bg-[#273B2E] transition-colors whitespace-nowrap cursor-pointer"
                                >
                                  Kirim Ulasan
                                </button>
                              </div>
                              {draft.error && (
                                <p className="text-xs text-[#8E2E1D]">
                                  {draft.error}
                                </p>
                              )}
                            </div>
                          ))}
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

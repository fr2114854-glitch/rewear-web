import { Lock, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type {
  AuthUser,
  Product,
  ShippingArea,
  ShippingCourier,
} from '../types';
import {
  PROMO_CODE_REWEAR15,
  SHIPPING_AREAS,
  SHIPPING_COURIERS,
  calculateCartTotals,
  calculateShippingCost,
  formatRupiah,
  isCourierAvailableForArea,
} from '../utils/storeLogic';
import { StudioGarmentVisual } from './StudioGarmentVisual';

export interface CheckoutDraft {
  promoCode: string;
  customerName: string;
  whatsapp: string;
  shippingAddress: string;
  shippingArea: ShippingArea;
  courier: ShippingCourier;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: Product[];
  currentUser: AuthUser | null;
  checkoutDraft: CheckoutDraft;
  onDraftChange: (next: CheckoutDraft) => void;
  onRequireAuthForCheckout: () => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: (payload: {
    customerName: string;
    whatsapp: string;
    shippingAddress: string;
    shippingArea: ShippingArea;
    courier: ShippingCourier;
    shippingCost: number;
    promoCode: string;
  }) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  currentUser,
  checkoutDraft,
  onDraftChange,
  onRequireAuthForCheckout,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  const [errorMsg, setErrorMsg] = useState('');

  const {
    promoCode,
    customerName,
    whatsapp,
    shippingAddress,
    shippingArea,
    courier,
  } = checkoutDraft;

  const prefilledForUserRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isOpen || !currentUser) {
      prefilledForUserRef.current = null;
      return;
    }
    if (prefilledForUserRef.current !== currentUser.id) {
      prefilledForUserRef.current = currentUser.id;
      if (!customerName.trim() || !whatsapp.trim()) {
        onDraftChange({
          ...checkoutDraft,
          customerName: customerName.trim()
            ? customerName
            : currentUser.fullName,
          whatsapp: whatsapp.trim() ? whatsapp : currentUser.whatsapp,
        });
      }
    }
  }, [
    isOpen,
    currentUser,
    customerName,
    whatsapp,
    checkoutDraft,
    onDraftChange,
  ]);

  useEffect(() => {
    if (!isOpen) {
      setErrorMsg('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const shippingCost = calculateShippingCost(shippingArea, courier);
  const totals = calculateCartTotals(cartItems, promoCode, shippingCost);

  const updateDraft = (patch: Partial<CheckoutDraft>) => {
    onDraftChange({ ...checkoutDraft, ...patch });
  };

  const handleAreaChange = (nextArea: ShippingArea) => {
    const nextCourier = isCourierAvailableForArea(nextArea, courier)
      ? courier
      : 'J&T Reguler';
    onDraftChange({
      ...checkoutDraft,
      shippingArea: nextArea,
      courier: nextCourier,
    });
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (cartItems.length === 0) {
      setErrorMsg('Keranjang masih kosong.');
      return;
    }

    if (!currentUser) {
      onRequireAuthForCheckout();
      return;
    }

    if (!customerName.trim()) {
      setErrorMsg('Nama penerima wajib diisi.');
      return;
    }
    if (!whatsapp.trim() || whatsapp.replace(/\D/g, '').length < 9) {
      setErrorMsg('Nomor WhatsApp aktif wajib diisi.');
      return;
    }
    if (!shippingAddress.trim()) {
      setErrorMsg('Alamat pengiriman wajib diisi.');
      return;
    }

    onCheckout({
      customerName: customerName.trim(),
      whatsapp: whatsapp.trim(),
      shippingAddress: shippingAddress.trim(),
      shippingArea,
      courier,
      shippingCost,
      promoCode: totals.appliedCode || '',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C241E]/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Belanja ReWear"
    >
      <div className="w-full max-w-md bg-[#FAF9F6] h-full flex flex-col border-l border-[#E4E0D8] shadow-xl">
        <div className="px-5 py-4 border-b border-[#E4E0D8] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#334B3B]" />
            <h2 className="font-display text-lg font-bold text-[#1C241E]">
              Keranjang Belanja ({cartItems.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang belanja"
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#5A625B] hover:bg-[#EFECE6] hover:text-[#1C241E] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {cartItems.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="font-display text-base font-semibold text-[#1C241E]">
                Keranjang belanjamu masih kosong
              </p>
              <p className="text-xs text-[#666F67] max-w-xs mx-auto">
                Setiap koleksi ReWear hanya tersedia 1 potong per model. Pilih
                pakaian favoritmu dari katalog sebelum kehabisan!
              </p>
            </div>
          ) : (
            <>
              {/* Item List */}
              <ul className="space-y-3">
                {cartItems.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-3.5 bg-white border border-[#E4E0D8] rounded-xl p-3"
                  >
                    <div className="h-16 w-20 rounded-lg overflow-hidden bg-[#F2EFE8] shrink-0 border border-[#E4E0D8]">
                      <StudioGarmentVisual
                        imageUrl={item.imageUrl}
                        illustrationKey={item.illustrationKey}
                        alt={item.name}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-medium text-[#666F67] truncate">
                        {item.brand} · Ukuran {item.size}
                      </p>
                      <p className="text-sm font-semibold text-[#1C241E] truncate">
                        {item.name}
                      </p>
                      <p className="font-mono text-xs font-semibold text-[#334B3B] tabular-nums mt-0.5">
                        {formatRupiah(item.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Hapus ${item.name} dari keranjang`}
                      className="p-2 text-[#848C85] hover:text-[#8E2E1D] transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>

              {/* Promo Code */}
              <div className="bg-[#F2EFE8] border border-[#E4E0D8] rounded-xl p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="cart-promo-input"
                    className="text-xs font-semibold text-[#1C241E] flex items-center gap-1.5"
                  >
                    <Tag className="h-3.5 w-3.5 text-[#4A6B53]" />
                    <span>Kode Promo</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft({ promoCode: PROMO_CODE_REWEAR15 })
                    }
                    className="text-[11px] font-mono font-semibold text-[#334B3B] underline underline-offset-2 cursor-pointer"
                  >
                    Pakai {PROMO_CODE_REWEAR15} (15%)
                  </button>
                </div>
                <input
                  id="cart-promo-input"
                  type="text"
                  value={promoCode}
                  onChange={(e) => updateDraft({ promoCode: e.target.value })}
                  placeholder="Masukkan kode REWEAR15"
                  className="w-full h-9 px-3 rounded-lg border border-[#D8D3C8] bg-white text-xs font-mono uppercase text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                />
                {promoCode.trim() !== '' && (
                  <p
                    className={`text-[11px] ${
                      totals.isPromoValid
                        ? 'text-[#334B3B] font-medium'
                        : 'text-[#8E2E1D]'
                    }`}
                  >
                    {totals.isPromoValid
                      ? 'Kode REWEAR15 aktif! Diskon 15% diterapkan.'
                      : 'Kode promo tidak valid. Gunakan REWEAR15 untuk diskon 15%.'}
                  </p>
                )}
              </div>

              {/* Ongkir / Shipping Area & Courier Selector */}
              <div className="bg-white border border-[#E4E0D8] rounded-xl p-4 space-y-3">
                <p className="text-xs font-semibold text-[#1C241E] flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-[#4A6B53]" />
                  <span>Pengiriman & Ongkos Kirim</span>
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="checkout-area"
                      className="block text-[11px] font-medium text-[#5A625B] mb-1"
                    >
                      Area Tujuan
                    </label>
                    <select
                      id="checkout-area"
                      value={shippingArea}
                      onChange={(e) =>
                        handleAreaChange(e.target.value as ShippingArea)
                      }
                      className="w-full h-9 px-2.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                    >
                      {SHIPPING_AREAS.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-courier"
                      className="block text-[11px] font-medium text-[#5A625B] mb-1"
                    >
                      Kurir Pengiriman
                    </label>
                    <select
                      id="checkout-courier"
                      value={courier}
                      onChange={(e) =>
                        updateDraft({
                          courier: e.target.value as ShippingCourier,
                        })
                      }
                      className="w-full h-9 px-2.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                    >
                      {SHIPPING_COURIERS.map((opt) => {
                        const available = isCourierAvailableForArea(
                          shippingArea,
                          opt
                        );
                        const rate = calculateShippingCost(shippingArea, opt);
                        return (
                          <option
                            key={opt}
                            value={opt}
                            disabled={!available}
                          >
                            {available
                              ? `${opt} (${formatRupiah(rate)})`
                              : `${opt} (Khusus Sby & Sda)`}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-1.5 border-t border-[#E4E0D8] pt-3 text-sm">
                <div className="flex justify-between text-[#5A625B]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">
                    {formatRupiah(totals.subtotal)}
                  </span>
                </div>
                {totals.discountAmount > 0 && (
                  <div className="flex justify-between text-[#334B3B]">
                    <span>Diskon Promo (15%)</span>
                    <span className="font-mono tabular-nums">
                      -{formatRupiah(totals.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#5A625B]">
                  <span>Ongkos Kirim ({courier})</span>
                  <span className="font-mono tabular-nums">
                    {formatRupiah(totals.shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-base text-[#1C241E] pt-1.5 border-t border-[#EFECE6]">
                  <span>Total Bayar</span>
                  <span className="font-mono tabular-nums">
                    {formatRupiah(totals.total)}
                  </span>
                </div>
              </div>

              {/* Checkout Form */}
              <form
                id="checkout-form"
                onSubmit={handleCheckoutSubmit}
                noValidate
                className="space-y-3 border-t border-[#E4E0D8] pt-4"
              >
                <p className="text-xs font-semibold text-[#1C241E]">
                  Data Pengiriman Pembeli
                </p>

                {errorMsg && (
                  <p
                    role="alert"
                    className="text-xs text-[#8E2E1D] bg-[#FDF3F1] border border-[#D4A59A] rounded-lg px-3 py-2"
                  >
                    {errorMsg}
                  </p>
                )}

                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-[11px] font-medium text-[#5A625B] mb-1"
                  >
                    Nama Lengkap *
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={customerName}
                    onChange={(e) =>
                      updateDraft({ customerName: e.target.value })
                    }
                    placeholder="Nama penerima paket"
                    className="w-full h-9 px-3 rounded-lg border border-[#D8D3C8] bg-white text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-wa"
                    className="block text-[11px] font-medium text-[#5A625B] mb-1"
                  >
                    Nomor WhatsApp *
                  </label>
                  <input
                    id="checkout-wa"
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => updateDraft({ whatsapp: e.target.value })}
                    placeholder="08xxxxxxxxxx"
                    className="w-full h-9 px-3 rounded-lg border border-[#D8D3C8] bg-white text-xs font-mono text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-[11px] font-medium text-[#5A625B] mb-1"
                  >
                    Alamat Lengkap Pengiriman *
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={2}
                    value={shippingAddress}
                    onChange={(e) =>
                      updateDraft({ shippingAddress: e.target.value })
                    }
                    placeholder="Alamat lengkap, kota, dan kode pos"
                    className="w-full p-2.5 rounded-lg border border-[#D8D3C8] bg-white text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                  />
                </div>
              </form>
            </>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-[#E4E0D8] bg-white">
            {!currentUser && (
              <p className="text-[11px] text-[#5A625B] flex items-center gap-1.5 mb-2.5">
                <Lock className="h-3.5 w-3.5 text-[#334B3B] shrink-0" />
                <span>
                  Wajib login akun sebelum checkout — klik untuk masuk atau daftar.
                </span>
              </p>
            )}
            <button
              type="submit"
              form="checkout-form"
              className="w-full h-11 rounded-lg bg-[#334B3B] text-[#FAF9F6] text-sm font-semibold hover:bg-[#273B2E] transition-colors cursor-pointer"
            >
              Buat Pesanan · {formatRupiah(totals.total)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

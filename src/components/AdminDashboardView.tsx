import {
  ArrowRight,
  Ban,
  CheckCircle2,
  ClipboardList,
  PackageCheck,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type {
  ClothingCategory,
  ClothingSize,
  ConditionGrade,
  Order,
  OrderStatus,
  Product,
  SellSubmission,
  SellSubmissionStatus,
  StockStatus,
} from '../types';
import {
  formatRupiah,
  getNextOrderStatus,
  getNextSellStatus,
} from '../utils/storeLogic';

interface AdminDashboardViewProps {
  products: Product[];
  orders: Order[];
  sellSubmissions: SellSubmission[];
  onAddProduct: (
    payload: Omit<Product, 'id' | 'reviews' | 'weeklyDrop'>
  ) => void;
  onToggleProductStock: (productId: string) => void;
  onAdvanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onApproveReturn: (orderId: string) => void;
  onRejectReturn: (orderId: string) => void;
  onAdvanceSellStatus: (
    submissionId: string,
    nextStatus: SellSubmissionStatus
  ) => void;
}

type AdminTab = 'catalog' | 'orders' | 'sell';

const STUDIO_PRESET_IMAGES: {
  label: string;
  imageUrl?: string;
  illustrationKey?: Product['illustrationKey'];
}[] = [
  {
    label: 'Foto Studio: Kemeja Linen',
    imageUrl: '/src/assets/images/product_linen_shirt_1796953268692.jpg',
  },
  {
    label: 'Foto Studio: Jaket Denim',
    imageUrl: '/src/assets/images/product_denim_jacket_1796953269917.jpg',
  },
  {
    label: 'Foto Studio: Cardigan Rajut',
    imageUrl: '/src/assets/images/product_knit_cardigan_1796953271431.jpg',
  },
  {
    label: 'Foto Studio: Celana Chino',
    imageUrl: '/src/assets/images/product_chino_pants_1796953269438.jpg',
  },
  {
    label: 'Foto Studio: Midi Sundress',
    imageUrl: '/src/assets/images/product_midi_dress_1796953271235.jpg',
  },
  { label: 'Ilustrasi Studio: Kaos Polo', illustrationKey: 'polo' },
  { label: 'Ilustrasi Studio: Overshirt Corduroy', illustrationKey: 'corduroy' },
  { label: 'Ilustrasi Studio: Kulot Linen', illustrationKey: 'culottes' },
  { label: 'Ilustrasi Studio: Jaket Bomber', illustrationKey: 'bomber' },
  { label: 'Ilustrasi Studio: Tote Bag Kanvas', illustrationKey: 'totebag' },
];

export function AdminDashboardView({
  products,
  orders,
  sellSubmissions,
  onAddProduct,
  onToggleProductStock,
  onAdvanceOrderStatus,
  onApproveReturn,
  onRejectReturn,
  onAdvanceSellStatus,
}: AdminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('catalog');

  // Add Product Form State
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<ClothingCategory>('Atasan');
  const [size, setSize] = useState<ClothingSize>('M');
  const [condition, setCondition] = useState<ConditionGrade>('Like New 95%');
  const [price, setPrice] = useState('60000');
  const [chestWidthCm, setChestWidthCm] = useState('52');
  const [lengthCm, setLengthCm] = useState('68');
  const [stockStatus, setStockStatus] = useState<StockStatus>('Ready');
  const [honestConditionNote, setHonestConditionNote] = useState('');
  const [visualIdx, setVisualIdx] = useState(0);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const parsedPrice = Number.parseInt(price, 10);
    const parsedLd = Number.parseInt(chestWidthCm, 10);
    const parsedLen = Number.parseInt(lengthCm, 10);

    if (!name.trim() || !brand.trim()) {
      setFormError('Nama pakaian dan merek wajib diisi.');
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice < 10000) {
      setFormError('Harga minimal Rp10.000.');
      return;
    }
    if (
      Number.isNaN(parsedLd) ||
      parsedLd < 20 ||
      Number.isNaN(parsedLen) ||
      parsedLen < 30
    ) {
      setFormError('Ukuran Lebar Dada (LD) dan Panjang (cm) harus valid.');
      return;
    }
    if (!honestConditionNote.trim()) {
      setFormError('Catatan kondisi jujur dari tim kurasi wajib diisi.');
      return;
    }

    const preset = STUDIO_PRESET_IMAGES[visualIdx] || STUDIO_PRESET_IMAGES[0];

    onAddProduct({
      name: name.trim(),
      brand: brand.trim(),
      category,
      size,
      condition,
      price: parsedPrice,
      chestWidthCm: parsedLd,
      lengthCm: parsedLen,
      stockStatus,
      honestConditionNote: honestConditionNote.trim(),
      imageUrl: preset.imageUrl,
      illustrationKey: preset.illustrationKey,
    });

    setName('');
    setBrand('');
    setPrice('60000');
    setChestWidthCm('52');
    setLengthCm('68');
    setHonestConditionNote('');
    setFormSuccess('Produk baru berhasil ditambahkan ke katalog ReWear!');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-20 sm:py-10 sm:pb-20 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E4E0D8] pb-5">
        <div>
          <p className="text-xs font-medium text-[#4A6B53]">
            Operasional Internal Tim Kurasi
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C241E] mt-1">
            Dashboard Admin ReWear
          </h1>
        </div>

        <div className="grid grid-cols-3 gap-3 text-left">
          <div className="bg-[#F2EFE8] border border-[#E4E0D8] rounded-lg px-3.5 py-2">
            <p className="text-[11px] text-[#666F67]">Katalog</p>
            <p className="font-mono text-base font-bold text-[#1C241E] tabular-nums">
              {products.length} item
            </p>
          </div>
          <div className="bg-[#F2EFE8] border border-[#E4E0D8] rounded-lg px-3.5 py-2">
            <p className="text-[11px] text-[#666F67]">Pesanan</p>
            <p className="font-mono text-base font-bold text-[#1C241E] tabular-nums">
              {orders.length} order
            </p>
          </div>
          <div className="bg-[#F2EFE8] border border-[#E4E0D8] rounded-lg px-3.5 py-2">
            <p className="text-[11px] text-[#666F67]">Sell Masuk</p>
            <p className="font-mono text-base font-bold text-[#1C241E] tabular-nums">
              {sellSubmissions.length} form
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Menu Dashboard Admin"
        className="flex flex-wrap gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'catalog'}
          onClick={() => setActiveTab('catalog')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === 'catalog'
              ? 'bg-[#334B3B] text-[#FAF9F6]'
              : 'bg-white border border-[#D8D3C8] text-[#4E564F] hover:text-[#1C241E]'
          }`}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Tambah & Kelola Katalog</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'orders'}
          onClick={() => setActiveTab('orders')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === 'orders'
              ? 'bg-[#334B3B] text-[#FAF9F6]'
              : 'bg-white border border-[#D8D3C8] text-[#4E564F] hover:text-[#1C241E]'
          }`}
        >
          <PackageCheck className="h-3.5 w-3.5" />
          <span>Kelola Pesanan ({orders.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'sell'}
          onClick={() => setActiveTab('sell')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === 'sell'
              ? 'bg-[#334B3B] text-[#FAF9F6]'
              : 'bg-white border border-[#D8D3C8] text-[#4E564F] hover:text-[#1C241E]'
          }`}
        >
          <ClipboardList className="h-3.5 w-3.5" />
          <span>Kurasi Sell to ReWear ({sellSubmissions.length})</span>
        </button>
      </div>

      {/* Tab 1: Add & Manage Catalog */}
      {activeTab === 'catalog' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleAddSubmit}
            noValidate
            className="lg:col-span-6 bg-white border border-[#E4E0D8] rounded-xl p-5 sm:p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-[#1C241E]">
              Input Pakaian Hasil Kurasi Baru
            </h2>

            {formError && (
              <p
                role="alert"
                className="text-xs text-[#8E2E1D] bg-[#FDF3F1] border border-[#D4A59A] rounded-lg px-3 py-2"
              >
                {formError}
              </p>
            )}
            {formSuccess && (
              <p
                role="status"
                className="text-xs text-[#2A4A34] bg-[#EEF5F0] border border-[#B9D1C0] rounded-lg px-3 py-2 flex items-center gap-2"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{formSuccess}</span>
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="admin-name"
                  className="block text-xs font-semibold text-[#1C241E] mb-1"
                >
                  Nama Pakaian *
                </label>
                <input
                  id="admin-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Misal: Flanel Kotak Earth Olive"
                  className="w-full h-9 px-3 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-brand"
                  className="block text-xs font-semibold text-[#1C241E] mb-1"
                >
                  Merek *
                </label>
                <input
                  id="admin-brand"
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Misal: Uniqlo"
                  className="w-full h-9 px-3 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label
                  htmlFor="admin-cat"
                  className="block text-xs font-semibold text-[#1C241E] mb-1"
                >
                  Kategori
                </label>
                <select
                  id="admin-cat"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as ClothingCategory)
                  }
                  className="w-full h-9 px-2.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-xs text-[#1C241E]"
                >
                  <option value="Atasan">Atasan</option>
                  <option value="Bawahan">Bawahan</option>
                  <option value="Outerwear">Outerwear</option>
                  <option value="Dress">Dress</option>
                  <option value="Aksesoris">Aksesoris</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="admin-size"
                  className="block text-xs font-semibold text-[#1C241E] mb-1"
                >
                  Ukuran
                </label>
                <select
                  id="admin-size"
                  value={size}
                  onChange={(e) => setSize(e.target.value as ClothingSize)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-xs text-[#1C241E]"
                >
                  <option value="S">S</option>
                  <option value="M">M</option>
                  <option value="L">L</option>
                  <option value="XL">XL</option>
                  <option value="XXL">XXL</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="admin-ld"
                  className="block text-xs font-semibold text-[#1C241E] mb-1"
                >
                  LD (cm) *
                </label>
                <input
                  id="admin-ld"
                  type="number"
                  value={chestWidthCm}
                  onChange={(e) => setChestWidthCm(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-xs font-mono text-[#1C241E]"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-len"
                  className="block text-xs font-semibold text-[#1C241E] mb-1"
                >
                  Panjang (cm) *
                </label>
                <input
                  id="admin-len"
                  type="number"
                  value={lengthCm}
                  onChange={(e) => setLengthCm(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-xs font-mono text-[#1C241E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="admin-cond"
                  className="block text-xs font-semibold text-[#1C241E] mb-1"
                >
                  Kondisi
                </label>
                <select
                  id="admin-cond"
                  value={condition}
                  onChange={(e) =>
                    setCondition(e.target.value as ConditionGrade)
                  }
                  className="w-full h-9 px-2.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-xs text-[#1C241E]"
                >
                  <option value="Like New 95%">Like New 95%</option>
                  <option value="Very Good 90%">Very Good 90%</option>
                  <option value="Good 85%">Good 85%</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="admin-price"
                  className="block text-xs font-semibold text-[#1C241E] mb-1"
                >
                  Harga (Rp) *
                </label>
                <input
                  id="admin-price"
                  type="number"
                  step={1000}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-xs font-mono text-[#1C241E]"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-status"
                  className="block text-xs font-semibold text-[#1C241E] mb-1"
                >
                  Status Stok
                </label>
                <select
                  id="admin-status"
                  value={stockStatus}
                  onChange={(e) =>
                    setStockStatus(e.target.value as StockStatus)
                  }
                  className="w-full h-9 px-2.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-xs text-[#1C241E]"
                >
                  <option value="Ready">Ready</option>
                  <option value="Sold">Sold</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-visual"
                className="block text-xs font-semibold text-[#1C241E] mb-1"
              >
                Foto / Visual Studio Mini
              </label>
              <select
                id="admin-visual"
                value={visualIdx}
                onChange={(e) => setVisualIdx(Number(e.target.value))}
                className="w-full h-9 px-2.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-xs text-[#1C241E]"
              >
                {STUDIO_PRESET_IMAGES.map((opt, idx) => (
                  <option key={opt.label} value={idx}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="admin-note"
                className="block text-xs font-semibold text-[#1C241E] mb-1"
              >
                Catatan Kondisi Jujur *
              </label>
              <textarea
                id="admin-note"
                rows={2}
                value={honestConditionNote}
                onChange={(e) => setHonestConditionNote(e.target.value)}
                placeholder="Misal: Tidak ada noda, kancing lengkap, sudah di-laundry & steam."
                className="w-full p-2.5 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
              />
            </div>

            <button
              type="submit"
              className="w-full h-10 rounded-lg bg-[#334B3B] text-[#FAF9F6] text-xs font-semibold hover:bg-[#273B2E] transition-colors cursor-pointer"
            >
              Tambahkan ke Katalog Publik
            </button>
          </form>

          {/* Existing Catalog Table */}
          <div className="lg:col-span-6 bg-white border border-[#E4E0D8] rounded-xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#1C241E]">
              Daftar Katalog Saat Ini ({products.length})
            </h2>
            <div className="divide-y divide-[#EFECE6] max-h-[540px] overflow-y-auto pr-1">
              {products.map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1C241E] truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#5A625B] font-mono tabular-nums">
                      {item.brand} · {item.size} · LD {item.chestWidthCm}/P{' '}
                      {item.lengthCm} cm · {formatRupiah(item.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleProductStock(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      item.stockStatus === 'Ready'
                        ? 'bg-[#EAF0EB] text-[#334B3B] border border-[#C9D9CD] hover:bg-[#DCE7DF]'
                        : 'bg-[#ECEAE4] text-[#5A625B] border border-[#D8D3C8] hover:bg-[#E0DDD5]'
                    }`}
                  >
                    {item.stockStatus} (Ubah)
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Manage Incoming Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.map((order) => {
            const nextStatus = getNextOrderStatus(order.status);
            const isWaitingConfirm = order.status === 'Menunggu Konfirmasi';
            const isCancelled = order.status === 'Dibatalkan';
            const isReturnPending = order.status === 'Pengajuan Retur';
            const isReturned = order.status === 'Diretur (Dana Dikembalikan)';
            const isCompleted = order.status === 'Selesai';

            const badgeClass = isCompleted
              ? 'bg-[#EAF0EB] border-[#C9D9CD] text-[#334B3B]'
              : isCancelled
                ? 'bg-[#FBF0EE] border-[#DFB9B2] text-[#8E2E1D]'
                : isReturnPending
                  ? 'bg-[#FEF5E6] border-[#E8C98E] text-[#9A5B13]'
                  : isReturned
                    ? 'bg-[#EDF3F7] border-[#BDD1DE] text-[#2F5266]'
                    : 'bg-[#F2EFE8] border-[#D8D3C8] text-[#1C241E]';

            return (
              <article
                key={order.id}
                className="bg-white border border-[#E4E0D8] rounded-xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#1C241E]">
                      {order.id}
                    </span>
                    <span className="text-xs text-[#666F67]">
                      · {order.createdAt}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded border ${badgeClass}`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#1C241E]">
                    {order.customerName} ({order.whatsapp})
                  </p>
                  <p className="text-xs text-[#5A625B]">
                    {order.items.map((i) => i.productName).join(', ')} —{' '}
                    <span className="font-mono font-semibold text-[#1C241E] tabular-nums">
                      {formatRupiah(order.total)}
                    </span>
                  </p>

                  {isReturnPending && order.returnRequest && (
                    <div className="mt-2 rounded-lg bg-[#FEF5E6] border border-[#E8C98E] p-3 text-xs text-[#7D470A] space-y-1">
                      <p className="font-semibold">
                        Alasan Retur: {order.returnRequest.reason}
                      </p>
                      <p>Keterangan: {order.returnRequest.notes}</p>
                      {order.returnRequest.photoFileName && (
                        <div className="flex items-center gap-2 pt-1">
                          {order.returnRequest.photoPreviewUrl && (
                            <img
                              src={order.returnRequest.photoPreviewUrl}
                              alt="Bukti retur pembeli"
                              className="h-9 w-9 rounded object-cover border border-black/15"
                            />
                          )}
                          <span>
                            Lampiran: {order.returnRequest.photoFileName}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {isCompleted && order.returnRequest?.decisionNote && (
                    <p className="text-xs text-[#8E2E1D] bg-[#FDF3F1] border border-[#E2BDB5] rounded px-2.5 py-1.5 mt-1">
                      {order.returnRequest.decisionNote}
                    </p>
                  )}
                </div>

                <div className="shrink-0 flex flex-wrap items-center gap-2">
                  {isCancelled ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FBF0EE] border border-[#DFB9B2] text-xs font-semibold text-[#8E2E1D]">
                      <Ban className="h-3.5 w-3.5" />
                      <span>Dibatalkan Pembeli</span>
                    </span>
                  ) : isReturnPending ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onApproveReturn(order.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#334B3B] text-[#FAF9F6] text-xs font-semibold hover:bg-[#273B2E] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Setujui Retur</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRejectReturn(order.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#B85C4B] text-[#8E2E1D] text-xs font-semibold hover:bg-[#FDF3F1] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        <span>Tolak Retur</span>
                      </button>
                    </>
                  ) : isReturned ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F5266]">
                      <RotateCcw className="h-4 w-4" />
                      <span>Diretur · Stok Kembali Ready</span>
                    </span>
                  ) : isWaitingConfirm ? (
                    <button
                      type="button"
                      onClick={() =>
                        onAdvanceOrderStatus(order.id, 'Diproses')
                      }
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#334B3B] text-[#FAF9F6] text-xs font-semibold hover:bg-[#273B2E] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Konfirmasi Pesanan</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : nextStatus ? (
                    <button
                      type="button"
                      onClick={() => onAdvanceOrderStatus(order.id, nextStatus)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#334B3B] text-[#FAF9F6] text-xs font-semibold hover:bg-[#273B2E] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Ubah ke {nextStatus}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#334B3B]">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Pesanan Selesai</span>
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Tab 3: Review Sell to ReWear Submissions */}
      {activeTab === 'sell' && (
        <div className="space-y-4">
          {sellSubmissions.map((sub) => {
            const nextStatus = getNextSellStatus(sub.status);
            return (
              <article
                key={sub.id}
                className="bg-white border border-[#E4E0D8] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#1C241E]">
                      {sub.id}
                    </span>
                    <span className="text-xs text-[#666F67]">
                      · {sub.pickupArea} · {sub.submittedAt}
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#EAF0EB] border border-[#C9D9CD] text-[#334B3B]">
                      {sub.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#1C241E]">
                    {sub.sellerName} ({sub.whatsapp})
                  </p>
                  <p className="text-xs text-[#5A625B]">
                    {sub.clothingType} ({sub.quantity} potong ·{' '}
                    {sub.estimatedCondition}) · Alamat: {sub.pickupAddress}
                  </p>
                </div>

                <div className="shrink-0">
                  {nextStatus ? (
                    <button
                      type="button"
                      onClick={() => onAdvanceSellStatus(sub.id, nextStatus)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#334B3B] text-[#FAF9F6] text-xs font-semibold hover:bg-[#273B2E] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Proses ke: {nextStatus}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#334B3B]">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Sudah Dibeli Tim</span>
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

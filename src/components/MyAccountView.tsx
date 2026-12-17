import {
  AlertCircle,
  CheckCircle2,
  Heart,
  ImagePlus,
  LogOut,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import type {
  AuthUser,
  Order,
  OrderStatus,
  Product,
  ReturnReason,
  SellSubmission,
  UserRole,
} from '../types';
import {
  ALL_ORDER_STATUSES,
  ORDER_STATUS_FLOW,
  RETURN_REASONS,
  SELL_STATUS_FLOW,
  canCancelOrder,
  canRequestReturn,
  filterOrdersByStatus,
  formatRupiah,
  isOrderConfirmedNotCancellable,
} from '../utils/storeLogic';
import { StudioGarmentVisual } from './StudioGarmentVisual';

type AccountTab = 'orders' | 'wishlist' | 'sell';
type AuthModalMode = 'login' | 'signup' | null;

export interface AuthPromptRequest {
  mode: 'login' | 'signup';
  notice?: string;
  nonce: number;
}

interface MyAccountViewProps {
  currentUser: AuthUser | null;
  orders: Order[];
  wishlistProducts: Product[];
  sellSubmissions: SellSubmission[];
  cartIds: string[];
  authPromptRequest?: AuthPromptRequest | null;
  onLogin: (payload: { email: string; password: string }) => string | null;
  onSignup: (payload: {
    fullName: string;
    email: string;
    whatsapp: string;
    password: string;
    role: UserRole;
  }) => string | null;
  onLogout: () => void;
  onSubmitReview: (payload: {
    orderId: string;
    productId: string;
    authorName: string;
    rating: number;
    comment: string;
  }) => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onGoToCatalog: () => void;
  onGoToSell: () => void;
  onGoToAdmin: () => void;
  onOpenCart: () => void;
  onCancelOrder: (orderId: string) => void;
  onRequestReturn: (
    orderId: string,
    payload: {
      reason: ReturnReason;
      notes: string;
      photoFileName?: string;
      photoPreviewUrl?: string;
    }
  ) => void;
}

export function MyAccountView({
  currentUser,
  orders,
  wishlistProducts,
  sellSubmissions,
  cartIds,
  authPromptRequest,
  onLogin,
  onSignup,
  onLogout,
  onSubmitReview,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
  onGoToCatalog,
  onGoToSell,
  onGoToAdmin,
  onOpenCart,
  onCancelOrder,
  onRequestReturn,
}: MyAccountViewProps) {
  const [activeTab, setActiveTab] = useState<AccountTab>('orders');
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    OrderStatus | 'Semua'
  >('Semua');
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>(null);
  const [authNotice, setAuthNotice] = useState('');

  // Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Signup Form State
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupWhatsapp, setSignupWhatsapp] = useState('');
  const [signupRole, setSignupRole] = useState<'Pembeli' | 'Pemasok Baju'>(
    'Pembeli'
  );
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');

  // Review Drafts
  const [reviewDrafts, setReviewDrafts] = useState<
    Record<string, { rating: number; comment: string; error?: string }>
  >({});

  // Cancel & Return Modal State
  const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);
  const [returnOrderId, setReturnOrderId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState<ReturnReason>(
    'Berubah Pikiran / Ingin Batal'
  );
  const [returnNotes, setReturnNotes] = useState('');
  const [returnPhotoFileName, setReturnPhotoFileName] = useState<
    string | undefined
  >();
  const [returnPhotoPreviewUrl, setReturnPhotoPreviewUrl] = useState<
    string | undefined
  >();
  const [returnError, setReturnError] = useState('');

  useEffect(() => {
    if (authPromptRequest && !currentUser) {
      setAuthError('');
      setAuthNotice(authPromptRequest.notice || '');
      setAuthModalMode(authPromptRequest.mode);
    }
  }, [authPromptRequest, currentUser]);

  const filteredOrders = filterOrdersByStatus(orders, orderStatusFilter);

  const openModal = (mode: Exclude<AuthModalMode, null>) => {
    setAuthError('');
    setAuthModalMode(mode);
  };

  const closeModal = () => {
    setAuthError('');
    setAuthNotice('');
    setAuthModalMode(null);
  };

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!loginEmail.trim() || !loginEmail.includes('@')) {
      setAuthError('Masukkan alamat email yang valid.');
      return;
    }
    if (loginPassword.length < 6) {
      setAuthError('Password minimal 6 karakter.');
      return;
    }
    const err = onLogin({
      email: loginEmail.trim(),
      password: loginPassword,
    });
    if (err) {
      setAuthError(err);
      return;
    }
    setLoginEmail('');
    setLoginPassword('');
    closeModal();
  };

  const handleSignupSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!signupName.trim()) {
      setAuthError('Nama lengkap wajib diisi.');
      return;
    }
    if (!signupEmail.trim() || !signupEmail.includes('@')) {
      setAuthError('Masukkan alamat email yang valid.');
      return;
    }
    if (!signupWhatsapp.trim() || signupWhatsapp.replace(/\D/g, '').length < 9) {
      setAuthError('Masukkan nomor WhatsApp aktif.');
      return;
    }
    if (signupPassword.length < 6) {
      setAuthError('Password minimal 6 karakter.');
      return;
    }
    if (signupPassword !== signupConfirmPassword) {
      setAuthError('Konfirmasi password tidak cocok.');
      return;
    }

    const err = onSignup({
      fullName: signupName.trim(),
      email: signupEmail.trim(),
      whatsapp: signupWhatsapp.trim(),
      password: signupPassword,
      role: signupRole,
    });
    if (err) {
      setAuthError(err);
      return;
    }
    setSignupName('');
    setSignupEmail('');
    setSignupWhatsapp('');
    setSignupPassword('');
    setSignupConfirmPassword('');
    closeModal();
  };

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

  const openReturnModal = (orderId: string) => {
    setReturnOrderId(orderId);
    setReturnReason('Berubah Pikiran / Ingin Batal');
    setReturnNotes('');
    setReturnPhotoFileName(undefined);
    setReturnPhotoPreviewUrl(undefined);
    setReturnError('');
  };

  const closeReturnModal = () => {
    setReturnOrderId(null);
    setReturnError('');
  };

  const handleReturnPhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReturnPhotoFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReturnPhotoPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReturnSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!returnOrderId) return;
    if (!returnNotes.trim()) {
      setReturnError('Mohon isi keterangan singkat alasan pengajuan retur.');
      return;
    }
    onRequestReturn(returnOrderId, {
      reason: returnReason,
      notes: returnNotes.trim(),
      photoFileName: returnPhotoFileName,
      photoPreviewUrl: returnPhotoPreviewUrl,
    });
    closeReturnModal();
  };

  const cancelTargetOrder =
    orders.find((o) => o.id === cancelOrderId) || null;
  const returnTargetOrder =
    orders.find((o) => o.id === returnOrderId) || null;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Page Title Top-Left */}
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1C241E]">
          My Account
        </h1>
      </div>

      {/* Main Banner / Account Status Card */}
      {!currentUser ? (
        <section
          aria-label="Masuk atau daftar akun ReWear"
          className="bg-[#F2EFE8] border border-[#E4E0D8] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div className="space-y-1.5 max-w-xl">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1C241E] text-balance">
              Enjoy Special Discounts and Stay Connected
            </h2>
            <p className="text-sm text-[#4E564F] leading-relaxed">
              Dapatkan akses diskon 15% pembeli pertama, pantau riwayat
              pesanan, dan kelola pengajuan Sell to ReWear di satu tempat.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openModal('login')}
              className="h-10 px-6 bg-white border border-[#1C241E] text-[#1C241E] text-xs font-semibold tracking-wider uppercase hover:bg-[#FAF9F6] transition-colors cursor-pointer"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => openModal('signup')}
              className="h-10 px-6 bg-[#1C241E] text-[#FAF9F6] text-xs font-semibold tracking-wider uppercase hover:bg-[#334B3B] transition-colors cursor-pointer"
            >
              Signup
            </button>
          </div>
        </section>
      ) : (
        <section
          aria-label="Profil pengguna aktif"
          className="bg-[#F2EFE8] border border-[#E4E0D8] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 bg-[#334B3B] text-[#FAF9F6] flex items-center justify-center shrink-0">
              <User className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-xl font-bold text-[#1C241E]">
                  {currentUser.fullName}
                </h2>
                <span className="text-xs font-semibold text-[#334B3B]">
                  · {currentUser.role}
                </span>
              </div>
              <p className="text-xs font-mono text-[#5A625B]">
                {currentUser.email} · {currentUser.whatsapp}
              </p>
              <p className="text-xs text-[#4A6B53] pt-0.5">
                Gunakan kode <span className="font-mono font-bold">REWEAR15</span>{' '}
                saat checkout untuk diskon 15%.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {cartIds.length > 0 && (
              <button
                type="button"
                onClick={onOpenCart}
                className="h-10 px-4 bg-[#334B3B] text-[#FAF9F6] text-xs font-semibold tracking-wider uppercase hover:bg-[#273B2E] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Lanjutkan Checkout ({cartIds.length})</span>
              </button>
            )}
            {currentUser.role === 'Admin Tim ReWear' && (
              <button
                type="button"
                onClick={onGoToAdmin}
                className="h-10 px-4 bg-[#334B3B] text-[#FAF9F6] text-xs font-semibold tracking-wider uppercase hover:bg-[#273B2E] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Dashboard Admin</span>
              </button>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="h-10 px-5 bg-white border border-[#1C241E] text-[#1C241E] text-xs font-semibold tracking-wider uppercase hover:bg-[#FAF9F6] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </section>
      )}

      {/* Underline Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Navigasi halaman akun"
        className="flex items-center gap-8 border-b border-[#E4E0D8]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'orders'}
          onClick={() => setActiveTab('orders')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'orders'
              ? 'border-[#1C241E] text-[#1C241E]'
              : 'border-transparent text-[#666F67] hover:text-[#1C241E]'
          }`}
        >
          Orders
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'wishlist'}
          onClick={() => setActiveTab('wishlist')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'wishlist'
              ? 'border-[#1C241E] text-[#1C241E]'
              : 'border-transparent text-[#666F67] hover:text-[#1C241E]'
          }`}
        >
          Wishlist ({wishlistProducts.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'sell'}
          onClick={() => setActiveTab('sell')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'sell'
              ? 'border-[#1C241E] text-[#1C241E]'
              : 'border-transparent text-[#666F67] hover:text-[#1C241E]'
          }`}
        >
          Sell to ReWear ({sellSubmissions.length})
        </button>
      </div>

      {/* Tab 1: Orders */}
      {activeTab === 'orders' && (
        <section className="space-y-6" aria-label="Daftar pesanan saya">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#1C241E] tabular-nums">
              My Orders ({filteredOrders.length})
            </h2>

            <div>
              <label htmlFor="account-order-filter" className="sr-only">
                Filter status pesanan
              </label>
              <select
                id="account-order-filter"
                aria-label="Filter status pesanan"
                value={orderStatusFilter}
                onChange={(e) =>
                  setOrderStatusFilter(e.target.value as OrderStatus | 'Semua')
                }
                className="h-9 px-3 border border-[#D8D3C8] bg-white text-xs font-medium text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53] cursor-pointer"
              >
                <option value="Semua">All status</option>
                {ALL_ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white border border-[#E4E0D8] py-16 px-6 text-center space-y-2.5">
              <Package
                className="h-10 w-10 mx-auto text-[#848C85]"
                strokeWidth={1.5}
              />
              <p className="font-display text-lg font-bold text-[#1C241E]">
                No Orders Found
              </p>
              <p className="text-sm text-[#5A625B]">
                {!currentUser
                  ? 'Silakan login untuk melihat riwayat pesanan Anda.'
                  : 'Place an order to see it listed here.'}
              </p>
              {!currentUser ? (
                <button
                  type="button"
                  onClick={() => openModal('login')}
                  className="mt-3 inline-flex items-center px-5 py-2.5 bg-[#334B3B] text-[#FAF9F6] text-xs font-semibold tracking-wider uppercase hover:bg-[#273B2E] transition-colors cursor-pointer"
                >
                  Login Sekarang
                </button>
              ) : (
                orders.length === 0 && (
                  <button
                    type="button"
                    onClick={onGoToCatalog}
                    className="mt-3 inline-flex items-center px-5 py-2.5 bg-[#334B3B] text-[#FAF9F6] text-xs font-semibold tracking-wider uppercase hover:bg-[#273B2E] transition-colors cursor-pointer"
                  >
                    Belanja Sekarang
                  </button>
                )
              )}
            </div>
          ) : (
            <div className="space-y-5" data-testid="account-orders-list">
              {filteredOrders.map((order) => {
                const activeIdx = ORDER_STATUS_FLOW.indexOf(order.status);
                const isCompleted = order.status === 'Selesai';
                const isCancelled = order.status === 'Dibatalkan';
                const isReturnPending = order.status === 'Pengajuan Retur';
                const isReturned =
                  order.status === 'Diretur (Dana Dikembalikan)';
                const allowCancel = canCancelOrder(order.status);
                const confirmedNotCancellable =
                  isOrderConfirmedNotCancellable(order.status);
                const allowReturn = canRequestReturn(order.status);

                const badgeClasses = isCompleted
                  ? 'bg-[#EAF0EB] text-[#334B3B] border-[#C9D9CD]'
                  : isCancelled
                    ? 'bg-[#FBF0EE] text-[#8E2E1D] border-[#DFB9B2]'
                    : isReturnPending
                      ? 'bg-[#FEF5E6] text-[#9A5B13] border-[#E8C98E]'
                      : isReturned
                        ? 'bg-[#EDF3F7] text-[#2F5266] border-[#BDD1DE]'
                        : 'bg-[#F2EFE8] text-[#1C241E] border-[#D8D3C8]';

                return (
                  <article
                    key={order.id}
                    className="bg-white border border-[#E4E0D8] p-5 sm:p-6 space-y-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFECE6] pb-4">
                      <div className="space-y-1">
                        <p className="font-mono text-xs text-[#666F67]">
                          {order.id} · {order.createdAt}
                          {order.customerEmail
                            ? ` · Akun: ${order.customerEmail}`
                            : ''}
                        </p>
                        <h3 className="text-base font-semibold text-[#1C241E]">
                          {order.customerName} ({order.whatsapp})
                        </h3>
                        <p className="text-xs text-[#5A625B]">
                          Alamat: {order.shippingAddress}
                        </p>
                        <p className="text-xs text-[#4A6B53]">
                          Pengiriman:{' '}
                          {order.shippingArea || 'Surabaya & Sidoarjo'} ·{' '}
                          {order.courier || 'Ambil di Tempat / COD'} (Ongkir{' '}
                          {formatRupiah(order.shippingCost ?? 0)})
                        </p>
                      </div>

                      <div className="text-right space-y-1">
                        <span
                          className={`inline-block text-xs font-semibold px-3 py-1 border ${badgeClasses}`}
                        >
                          {order.status}
                        </span>
                        <p className="font-mono text-base font-bold text-[#1C241E] tabular-nums">
                          {formatRupiah(order.total)}
                        </p>
                        <p className="text-[11px] text-[#5A625B] font-mono tabular-nums">
                          Subtotal {formatRupiah(order.subtotal)}
                          {order.discountAmount > 0
                            ? ` · Promo -${formatRupiah(order.discountAmount)}`
                            : ''}
                          {` · Ongkir ${formatRupiah(order.shippingCost ?? 0)}`}
                        </p>
                      </div>
                    </div>

                    {/* Progress Stepper or Cancel/Return Summary */}
                    {isCancelled ? (
                      <div className="bg-[#FBF0EE] border border-[#E5C7C1] px-4 py-3 text-xs text-[#8E2E1D] flex items-start gap-2">
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>
                          Pesanan telah dibatalkan
                          {order.cancelledAt ? ` pada ${order.cancelledAt}` : ''}.
                          Stok produk otomatis dikembalikan ke status Ready di
                          katalog.
                        </span>
                      </div>
                    ) : isReturnPending || isReturned ? (
                      <div
                        className={`border px-4 py-3 text-xs space-y-2 ${
                          isReturnPending
                            ? 'bg-[#FEF5E6] border-[#E8C98E] text-[#7D470A]'
                            : 'bg-[#EDF3F7] border-[#BDD1DE] text-[#264659]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold">
                            {isReturnPending
                              ? 'Pengajuan Retur Barang Menunggu Peninjauan Admin'
                              : 'Retur Barang Disetujui (Dana Dikembalikan)'}
                          </p>
                          {order.returnRequest?.submittedAt && (
                            <span className="font-mono text-[11px] opacity-80">
                              {order.returnRequest.submittedAt}
                            </span>
                          )}
                        </div>
                        {order.returnRequest && (
                          <div className="space-y-1">
                            <p>
                              <strong>Alasan:</strong>{' '}
                              {order.returnRequest.reason}
                            </p>
                            <p>
                              <strong>Keterangan:</strong>{' '}
                              {order.returnRequest.notes}
                            </p>
                            {order.returnRequest.photoFileName && (
                              <div className="flex items-center gap-2 pt-1">
                                {order.returnRequest.photoPreviewUrl && (
                                  <img
                                    src={order.returnRequest.photoPreviewUrl}
                                    alt="Bukti foto retur"
                                    className="h-10 w-10 object-cover border border-black/15"
                                  />
                                )}
                                <span className="text-[11px]">
                                  Bukti foto: {order.returnRequest.photoFileName}
                                </span>
                              </div>
                            )}
                            {order.returnRequest.decisionNote && (
                              <p className="pt-1 font-medium">
                                {order.returnRequest.decisionNote}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                          {ORDER_STATUS_FLOW.map((step, idx) => {
                            const reached = idx <= activeIdx;
                            return (
                              <div key={step} className="space-y-1.5">
                                <div
                                  className={`h-1.5 ${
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

                        {isCompleted && order.returnRequest?.decisionNote && (
                          <div className="bg-[#FDF3F1] border border-[#E2BDB5] px-3.5 py-2.5 text-xs text-[#8E2E1D] space-y-0.5">
                            <p className="font-semibold">
                              Catatan Retur Barang:
                            </p>
                            <p>{order.returnRequest.decisionNote}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Order Items + Review */}
                    <div className="space-y-3">
                      {order.items.map((item) => {
                        const key = `${order.id}:${item.productId}`;
                        const draft = getDraft(key);

                        return (
                          <div
                            key={item.productId}
                            className="border border-[#EFECE6] bg-[#FAF9F6] p-4 space-y-3"
                          >
                            <div className="flex items-center gap-3.5">
                              <div className="h-14 w-12 overflow-hidden bg-[#F2EFE8] shrink-0 border border-[#E4E0D8]">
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
                                    Terima kasih! Ulasan kamu sudah
                                    dipublikasikan di halaman produk.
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
                                      htmlFor={`acc-review-${key}`}
                                      className="sr-only"
                                    >
                                      Ulasan untuk {item.productName}
                                    </label>
                                    <input
                                      id={`acc-review-${key}`}
                                      type="text"
                                      value={draft.comment}
                                      onChange={(e) =>
                                        updateDraft(key, {
                                          comment: e.target.value,
                                          error: undefined,
                                        })
                                      }
                                      placeholder="Bagaimana kualitas bahan, ukuran, dan kebersihannya?"
                                      className="flex-1 h-9 px-3 border border-[#D8D3C8] bg-white text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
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
                                      className="h-9 px-4 bg-[#334B3B] text-white text-xs font-semibold hover:bg-[#273B2E] transition-colors whitespace-nowrap cursor-pointer"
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

                    {/* Buyer Cancel / Confirmed Info / Return Action Footer */}
                    {allowCancel && (
                      <div className="pt-2 border-t border-[#EFECE6] flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-[#5A625B]">
                          Pesanan belum dikonfirmasi Admin dan masih dapat
                          dibatalkan.
                        </p>
                        <button
                          type="button"
                          onClick={() => setCancelOrderId(order.id)}
                          className="h-9 px-4 bg-white border border-[#B85C4B] text-[#8E2E1D] text-xs font-semibold hover:bg-[#FDF3F1] transition-colors cursor-pointer"
                        >
                          Batalkan Pesanan
                        </button>
                      </div>
                    )}

                    {confirmedNotCancellable && (
                      <div className="pt-2 border-t border-[#EFECE6]">
                        <p className="text-xs text-[#5A625B] bg-[#F2EFE8] border border-[#E4E0D8] px-3.5 py-2.5">
                          Pesanan sudah dikonfirmasi penjual dan tidak dapat
                          dibatalkan. Jika ingin membatalkan, mohon tunggu hingga
                          barang sampai lalu ajukan Retur Barang.
                        </p>
                      </div>
                    )}

                    {allowReturn && (
                      <div className="pt-2 border-t border-[#EFECE6] flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-[#5A625B]">
                          Barang tidak sesuai atau berubah pikiran setelah
                          diterima?
                        </p>
                        <button
                          type="button"
                          onClick={() => openReturnModal(order.id)}
                          className="inline-flex items-center gap-1.5 h-9 px-4 bg-white border border-[#1C241E] text-[#1C241E] text-xs font-semibold hover:bg-[#F2EFE8] transition-colors cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Ajukan Retur Barang</span>
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Tab 2: Wishlist */}
      {activeTab === 'wishlist' && (
        <section className="space-y-6" aria-label="Daftar wishlist saya">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#1C241E] tabular-nums">
              My Wishlist ({wishlistProducts.length})
            </h2>
          </div>

          {wishlistProducts.length === 0 ? (
            <div className="bg-white border border-[#E4E0D8] py-16 px-6 text-center space-y-2.5">
              <Heart
                className="h-10 w-10 mx-auto text-[#848C85]"
                strokeWidth={1.5}
              />
              <p className="font-display text-lg font-bold text-[#1C241E]">
                Wishlist Masih Kosong
              </p>
              <p className="text-sm text-[#5A625B]">
                {!currentUser
                  ? 'Silakan login untuk melihat dan menyimpan daftar wishlist akun Anda.'
                  : 'Klik ikon hati pada katalog pakaian untuk menyimpan item favoritmu di sini.'}
              </p>
              {!currentUser ? (
                <button
                  type="button"
                  onClick={() => openModal('login')}
                  className="mt-3 inline-flex items-center px-5 py-2.5 bg-[#334B3B] text-[#FAF9F6] text-xs font-semibold tracking-wider uppercase hover:bg-[#273B2E] transition-colors cursor-pointer"
                >
                  Login Sekarang
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onGoToCatalog}
                  className="mt-3 inline-flex items-center px-5 py-2.5 bg-[#334B3B] text-[#FAF9F6] text-xs font-semibold tracking-wider uppercase hover:bg-[#273B2E] transition-colors cursor-pointer"
                >
                  Jelajahi Katalog
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {wishlistProducts.map((product) => {
                const isSold = product.stockStatus === 'Sold';
                const isInCart = cartIds.includes(product.id);

                return (
                  <article
                    key={product.id}
                    className="flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F2EFE8]">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product.id)}
                          aria-label={`Lihat detail ${product.name}`}
                          className="h-full w-full block cursor-pointer"
                        >
                          <StudioGarmentVisual
                            imageUrl={product.imageUrl}
                            illustrationKey={product.illustrationKey}
                            alt={product.name}
                            className={isSold ? 'opacity-70 grayscale-[25%]' : ''}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(product.id)}
                          aria-label={`Hapus ${product.name} dari wishlist`}
                          className="absolute top-2.5 right-2.5 h-8 w-8 inline-flex items-center justify-center bg-white/90 border border-[#D8D3C8] text-[#8E2E1D] hover:bg-white cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="pt-3 space-y-1">
                        <h3 className="text-xs sm:text-[13px] font-semibold text-[#1C241E] leading-snug">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(product.id)}
                            className="text-left uppercase tracking-wide hover:text-[#4A6B53] cursor-pointer"
                          >
                            {product.name}
                          </button>
                        </h3>
                        <p className="font-mono text-xs sm:text-sm font-medium text-[#334B3B] tabular-nums">
                          {formatRupiah(product.price)}
                        </p>
                        <p className="text-[11px] text-[#666F67] font-mono tabular-nums">
                          {product.brand} · {product.size} · {product.condition}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isSold || isInCart}
                        onClick={() => onAddToCart(product)}
                        className={`flex-1 py-2 px-3 text-[11px] font-semibold tracking-wide transition-colors ${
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
        </section>
      )}

      {/* Tab 3: Sell to ReWear */}
      {activeTab === 'sell' && (
        <section
          className="space-y-6"
          aria-label="Status pengajuan Sell to ReWear"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#1C241E] tabular-nums">
              Pengajuan Sell to ReWear ({sellSubmissions.length})
            </h2>
            <button
              type="button"
              onClick={onGoToSell}
              className="inline-flex items-center gap-1.5 h-9 px-4 bg-[#334B3B] text-[#FAF9F6] text-xs font-semibold tracking-wider uppercase hover:bg-[#273B2E] transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Ajukan Jual Baju</span>
            </button>
          </div>

          {sellSubmissions.length === 0 ? (
            <div className="bg-white border border-[#E4E0D8] py-14 px-6 text-center space-y-2.5">
              <p className="font-display text-lg font-bold text-[#1C241E]">
                Belum Ada Pengajuan Jual Baju
              </p>
              <p className="text-sm text-[#5A625B]">
                {!currentUser
                  ? 'Silakan login untuk melihat riwayat pengajuan jual baju Anda.'
                  : 'Punya pakaian layak pakai di Surabaya atau Sidoarjo? Dapatkan bonus cashback Rp5.000/potong untuk 30 pemasok awal.'}
              </p>
              {!currentUser && (
                <button
                  type="button"
                  onClick={() => openModal('login')}
                  className="mt-3 inline-flex items-center px-5 py-2.5 bg-[#334B3B] text-[#FAF9F6] text-xs font-semibold tracking-wider uppercase hover:bg-[#273B2E] transition-colors cursor-pointer"
                >
                  Login Sekarang
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {sellSubmissions.map((sub) => {
                const activeIdx = SELL_STATUS_FLOW.indexOf(sub.status);
                return (
                  <article
                    key={sub.id}
                    className="bg-white border border-[#E4E0D8] p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFECE6] pb-3">
                      <div>
                        <p className="font-mono text-xs text-[#666F67]">
                          {sub.id} · {sub.submittedAt}
                        </p>
                        <h3 className="text-sm font-semibold text-[#1C241E] mt-0.5">
                          {sub.clothingType} ({sub.quantity} potong ·{' '}
                          {sub.estimatedCondition})
                        </h3>
                        <p className="text-xs text-[#5A625B] mt-0.5">
                          {sub.pickupArea} — {sub.pickupAddress}
                        </p>
                      </div>
                      <div className="text-right space-y-1">
                        <span className="inline-block text-xs font-semibold px-3 py-1 bg-[#F2EFE8] border border-[#D8D3C8] text-[#1C241E]">
                          {sub.status}
                        </span>
                        <p className="text-xs font-mono font-semibold text-[#334B3B] tabular-nums">
                          Cashback +{formatRupiah(sub.estimatedCashback)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      {SELL_STATUS_FLOW.map((step, idx) => {
                        const reached = idx <= activeIdx;
                        return (
                          <div key={step} className="space-y-1">
                            <div
                              className={`h-1.5 ${
                                reached ? 'bg-[#4A6B53]' : 'bg-[#E4E0D8]'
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
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Auth Modal (Login / Signup) */}
      {authModalMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C241E]/50 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label={
            authModalMode === 'login' ? 'Masuk Akun ReWear' : 'Daftar Akun ReWear'
          }
        >
          <div className="w-full max-w-md bg-[#FAF9F6] border border-[#E4E0D8] shadow-xl p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-[#E4E0D8] pb-3.5">
              <div className="flex items-center gap-6">
                <button
                  type="button"
                  onClick={() => openModal('login')}
                  className={`pb-1 text-sm font-semibold border-b-2 cursor-pointer ${
                    authModalMode === 'login'
                      ? 'border-[#1C241E] text-[#1C241E]'
                      : 'border-transparent text-[#666F67] hover:text-[#1C241E]'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => openModal('signup')}
                  className={`pb-1 text-sm font-semibold border-b-2 cursor-pointer ${
                    authModalMode === 'signup'
                      ? 'border-[#1C241E] text-[#1C241E]'
                      : 'border-transparent text-[#666F67] hover:text-[#1C241E]'
                  }`}
                >
                  Signup
                </button>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup form akun"
                className="h-8 w-8 inline-flex items-center justify-center text-[#5A625B] hover:text-[#1C241E] hover:bg-[#EFECE6] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {authNotice && (
              <p
                role="status"
                className="text-xs font-medium text-[#334B3B] bg-[#EEF5F0] border border-[#B9D1C0] px-3 py-2"
              >
                {authNotice}
              </p>
            )}

            {authError && (
              <p
                role="alert"
                className="text-xs text-[#8E2E1D] bg-[#FDF3F1] border border-[#D4A59A] px-3 py-2"
              >
                {authError}
              </p>
            )}

            {authModalMode === 'login' ? (
              <form
                onSubmit={handleLoginSubmit}
                noValidate
                className="space-y-4"
              >
                <div className="bg-[#F2EFE8] border border-[#E4E0D8] p-3 text-xs text-[#4E564F] flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#1C241E]">Akun Demo</p>
                    <p className="font-mono text-[11px]">
                      pembeli@rewear.id / 123456
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginEmail('pembeli@rewear.id');
                      setLoginPassword('123456');
                      setAuthError('');
                    }}
                    className="px-2.5 py-1.5 bg-white border border-[#D8D3C8] text-[11px] font-semibold text-[#1C241E] hover:border-[#1C241E] cursor-pointer shrink-0"
                  >
                    Isi Akun Demo
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-semibold text-[#1C241E] mb-1"
                  >
                    Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="pembeli@rewear.id"
                    className="w-full h-10 px-3 border border-[#D8D3C8] bg-white text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[#1C241E] mb-1"
                  >
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full h-10 px-3 border border-[#D8D3C8] bg-white text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-10 bg-[#1C241E] text-[#FAF9F6] text-xs font-semibold tracking-wider uppercase hover:bg-[#334B3B] transition-colors cursor-pointer"
                >
                  Masuk ke Akun
                </button>
              </form>
            ) : (
              <form
                onSubmit={handleSignupSubmit}
                noValidate
                className="space-y-3.5"
              >
                <div>
                  <label
                    htmlFor="signup-name"
                    className="block text-xs font-semibold text-[#1C241E] mb-1"
                  >
                    Nama Lengkap *
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="Nama lengkap kamu"
                    className="w-full h-9 px-3 border border-[#D8D3C8] bg-white text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="signup-email"
                      className="block text-xs font-semibold text-[#1C241E] mb-1"
                    >
                      Email *
                    </label>
                    <input
                      id="signup-email"
                      type="email"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full h-9 px-3 border border-[#D8D3C8] bg-white text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="signup-wa"
                      className="block text-xs font-semibold text-[#1C241E] mb-1"
                    >
                      No. WhatsApp *
                    </label>
                    <input
                      id="signup-wa"
                      type="tel"
                      value={signupWhatsapp}
                      onChange={(e) => setSignupWhatsapp(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full h-9 px-3 border border-[#D8D3C8] bg-white text-xs font-mono text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signup-role"
                    className="block text-xs font-semibold text-[#1C241E] mb-1"
                  >
                    Peran Akun
                  </label>
                  <select
                    id="signup-role"
                    value={signupRole}
                    onChange={(e) =>
                      setSignupRole(
                        e.target.value as 'Pembeli' | 'Pemasok Baju'
                      )
                    }
                    className="w-full h-9 px-2.5 border border-[#D8D3C8] bg-white text-xs text-[#1C241E]"
                  >
                    <option value="Pembeli">Pembeli</option>
                    <option value="Pemasok Baju">
                      Pemasok Baju (Sell to ReWear)
                    </option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="signup-password"
                      className="block text-xs font-semibold text-[#1C241E] mb-1"
                    >
                      Password *
                    </label>
                    <input
                      id="signup-password"
                      type="password"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="Min. 6 karakter"
                      className="w-full h-9 px-3 border border-[#D8D3C8] bg-white text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="signup-confirm"
                      className="block text-xs font-semibold text-[#1C241E] mb-1"
                    >
                      Konfirmasi Password *
                    </label>
                    <input
                      id="signup-confirm"
                      type="password"
                      value={signupConfirmPassword}
                      onChange={(e) => setSignupConfirmPassword(e.target.value)}
                      placeholder="Ulangi password"
                      className="w-full h-9 px-3 border border-[#D8D3C8] bg-white text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-10 bg-[#1C241E] text-[#FAF9F6] text-xs font-semibold tracking-wider uppercase hover:bg-[#334B3B] transition-colors cursor-pointer"
                >
                  Buat Akun Sekarang
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Cancel Order Confirmation Modal */}
      {cancelTargetOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C241E]/50 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi Pembatalan Pesanan"
        >
          <div className="w-full max-w-md bg-[#FAF9F6] border border-[#E4E0D8] shadow-xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#E4E0D8] pb-3">
              <div>
                <p className="font-mono text-[11px] text-[#666F67]">
                  {cancelTargetOrder.id}
                </p>
                <h2 className="font-display text-lg font-bold text-[#1C241E] mt-0.5">
                  Apakah Anda yakin ingin membatalkan pesanan ini?
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCancelOrderId(null)}
                aria-label="Tutup konfirmasi pembatalan"
                className="h-8 w-8 inline-flex items-center justify-center text-[#5A625B] hover:text-[#1C241E] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-[#5A625B] leading-relaxed">
              Pesanan untuk{' '}
              <strong className="text-[#1C241E]">
                {cancelTargetOrder.items.map((i) => i.productName).join(', ')}
              </strong>{' '}
              akan dibatalkan dan stok produk akan langsung tersedia kembali di
              katalog ReWear.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setCancelOrderId(null)}
                className="h-9 px-4 bg-white border border-[#D8D3C8] text-xs font-semibold text-[#1C241E] hover:border-[#1C241E] transition-colors cursor-pointer"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  onCancelOrder(cancelTargetOrder.id);
                  setCancelOrderId(null);
                }}
                className="h-9 px-4 bg-[#8E2E1D] text-white text-xs font-semibold hover:bg-[#732315] transition-colors cursor-pointer"
              >
                Ya, Batalkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Return Request Modal */}
      {returnTargetOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C241E]/50 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Form Pengajuan Retur Barang"
        >
          <div className="w-full max-w-md bg-[#FAF9F6] border border-[#E4E0D8] shadow-xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#E4E0D8] pb-3">
              <div>
                <p className="font-mono text-[11px] text-[#666F67]">
                  {returnTargetOrder.id} ·{' '}
                  {formatRupiah(returnTargetOrder.total)}
                </p>
                <h2 className="font-display text-lg font-bold text-[#1C241E] mt-0.5">
                  Ajukan Retur Barang
                </h2>
              </div>
              <button
                type="button"
                onClick={closeReturnModal}
                aria-label="Tutup form retur barang"
                className="h-8 w-8 inline-flex items-center justify-center text-[#5A625B] hover:text-[#1C241E] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {returnError && (
              <p
                role="alert"
                className="text-xs text-[#8E2E1D] bg-[#FDF3F1] border border-[#D4A59A] px-3 py-2"
              >
                {returnError}
              </p>
            )}

            <form
              onSubmit={handleReturnSubmit}
              noValidate
              className="space-y-3.5"
            >
              <div>
                <label
                  htmlFor="return-reason"
                  className="block text-xs font-semibold text-[#1C241E] mb-1"
                >
                  Alasan Retur *
                </label>
                <select
                  id="return-reason"
                  value={returnReason}
                  onChange={(e) =>
                    setReturnReason(e.target.value as ReturnReason)
                  }
                  className="w-full h-9 px-2.5 border border-[#D8D3C8] bg-white text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                >
                  {RETURN_REASONS.map((reason) => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="return-notes"
                  className="block text-xs font-semibold text-[#1C241E] mb-1"
                >
                  Keterangan Tambahan *
                </label>
                <textarea
                  id="return-notes"
                  rows={3}
                  value={returnNotes}
                  onChange={(e) => setReturnNotes(e.target.value)}
                  placeholder="Jelaskan kondisi barang atau alasan pengajuan retur secara singkat..."
                  className="w-full p-2.5 border border-[#D8D3C8] bg-white text-xs text-[#1C241E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53]"
                />
              </div>

              <div>
                <label
                  htmlFor="return-photo"
                  className="block text-xs font-semibold text-[#1C241E] mb-1"
                >
                  Upload Bukti Foto Barang (Opsional)
                </label>
                <label
                  htmlFor="return-photo"
                  className="flex items-center gap-2 h-9 px-3 border border-dashed border-[#B7B0A2] bg-white text-xs text-[#4E564F] hover:border-[#334B3B] cursor-pointer truncate"
                >
                  <Upload className="h-3.5 w-3.5 shrink-0 text-[#4A6B53]" />
                  <span className="truncate">
                    {returnPhotoFileName || 'Pilih file foto (JPG/PNG)'}
                  </span>
                </label>
                <input
                  id="return-photo"
                  type="file"
                  accept="image/*"
                  onChange={handleReturnPhotoChange}
                  className="sr-only"
                />
                {returnPhotoPreviewUrl && (
                  <div className="mt-2 flex items-center gap-2.5 bg-[#F2EFE8] border border-[#E4E0D8] p-2">
                    <img
                      src={returnPhotoPreviewUrl}
                      alt="Pratinjau bukti retur"
                      className="h-10 w-10 object-cover border border-[#D8D3C8]"
                    />
                    <span className="text-[11px] text-[#5A625B] flex-1 truncate">
                      {returnPhotoFileName}
                    </span>
                    <ImagePlus className="h-3.5 w-3.5 text-[#4A6B53]" />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeReturnModal}
                  className="h-9 px-4 bg-white border border-[#D8D3C8] text-xs font-semibold text-[#1C241E] hover:border-[#1C241E] transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 bg-[#1C241E] text-[#FAF9F6] text-xs font-semibold hover:bg-[#334B3B] transition-colors cursor-pointer"
                >
                  Kirim Pengajuan Retur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

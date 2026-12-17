import { useEffect, useMemo, useState } from 'react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { CartDrawer, type CheckoutDraft } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import {
  MyAccountView,
  type AuthPromptRequest,
} from './components/MyAccountView';
import { Navbar, type ActivePage } from './components/Navbar';
import { OrderHistoryView } from './components/OrderHistoryView';
import { ProductDetailView } from './components/ProductDetailView';
import { SellToReWearView } from './components/SellToReWearView';
import type {
  AuthUser,
  Order,
  OrderStatus,
  Product,
  ProductFilterCriteria,
  ReturnReason,
  SellSubmission,
  SellSubmissionStatus,
  ShippingArea,
  ShippingCourier,
  UserRole,
} from './types';
import {
  loadCartIds,
  loadCurrentUserId,
  loadOrders,
  loadProducts,
  loadPromoDismissed,
  loadRole,
  loadSellSubmissions,
  loadUsers,
  loadWishlistsByUser,
  saveCartIds,
  saveCurrentUserId,
  saveOrders,
  saveProducts,
  savePromoDismissed,
  saveRole,
  saveSellSubmissions,
  saveUsers,
  saveWishlistsByUser,
} from './utils/storage';
import {
  calculateCartTotals,
  calculateSellCashback,
  EARLY_SUPPLIER_LIMIT,
  filterProducts,
  getOrdersForAccount,
  getSellSubmissionsForAccount,
  getWishlistIdsForAccount,
  restoreProductsStockForOrder,
} from './utils/storeLogic';

const INITIAL_FILTERS: ProductFilterCriteria = {
  search: '',
  category: 'Semua',
  availability: 'Semua',
  size: 'Semua',
  condition: 'Semua',
  priceRange: 'Semua',
  weeklyDropOnly: false,
};

const INITIAL_CHECKOUT_DRAFT: CheckoutDraft = {
  promoCode: '',
  customerName: '',
  whatsapp: '',
  shippingAddress: '',
  shippingArea: 'Surabaya & Sidoarjo',
  courier: 'Ambil di Tempat / COD',
};

function formatNowLabel(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => loadProducts());
  const [cartIds, setCartIds] = useState<string[]>(() => loadCartIds());
  const [wishlistsByUser, setWishlistsByUser] = useState<
    Record<string, string[]>
  >(() => loadWishlistsByUser());
  const [users, setUsers] = useState<AuthUser[]>(() => loadUsers());
  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    loadCurrentUserId()
  );
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());
  const [sellSubmissions, setSellSubmissions] = useState<SellSubmission[]>(() =>
    loadSellSubmissions()
  );
  const [activeRole, setActiveRole] = useState<UserRole>(() => loadRole());
  const [promoDismissed, setPromoDismissed] = useState<boolean>(() =>
    loadPromoDismissed()
  );

  const [activePage, setActivePage] = useState<ActivePage>(() => {
    const initialRole = loadRole();
    if (initialRole === 'Admin Tim ReWear') return 'admin';
    if (initialRole === 'Pemasok Baju') return 'sell';
    return 'catalog';
  });
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutDraft, setCheckoutDraft] = useState<CheckoutDraft>(
    INITIAL_CHECKOUT_DRAFT
  );
  const [pendingCheckout, setPendingCheckout] = useState(false);
  const [authPromptRequest, setAuthPromptRequest] =
    useState<AuthPromptRequest | null>(null);
  const [filters, setFilters] =
    useState<ProductFilterCriteria>(INITIAL_FILTERS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveProducts(products);
  }, [products]);

  useEffect(() => {
    saveCartIds(cartIds);
  }, [cartIds]);

  useEffect(() => {
    saveWishlistsByUser(wishlistsByUser);
  }, [wishlistsByUser]);

  useEffect(() => {
    saveUsers(users);
  }, [users]);

  useEffect(() => {
    saveCurrentUserId(currentUserId);
  }, [currentUserId]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    saveSellSubmissions(sellSubmissions);
  }, [sellSubmissions]);

  useEffect(() => {
    saveRole(activeRole);
  }, [activeRole]);

  useEffect(() => {
    savePromoDismissed(promoDismissed);
  }, [promoDismissed]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || null,
    [users, currentUserId]
  );

  const accountOrders = useMemo(
    () => getOrdersForAccount(orders, currentUser),
    [orders, currentUser]
  );

  const accountSellSubmissions = useMemo(
    () => getSellSubmissionsForAccount(sellSubmissions, currentUser),
    [sellSubmissions, currentUser]
  );

  const wishlistIds = useMemo(
    () => getWishlistIdsForAccount(wishlistsByUser, currentUser),
    [wishlistsByUser, currentUser]
  );

  const filteredProducts = useMemo(
    () => filterProducts(products, filters),
    [products, filters]
  );

  const cartItems = useMemo(
    () =>
      cartIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => p !== undefined && p.stockStatus === 'Ready'),
    [cartIds, products]
  );

  const wishlistProducts = useMemo(
    () =>
      wishlistIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => p !== undefined),
    [wishlistIds, products]
  );

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || null,
    [products, selectedProductId]
  );

  const scrollToTarget = (elementId: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(elementId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 50);
  };

  const handleRoleChange = (nextRole: UserRole) => {
    setActiveRole(nextRole);
    if (nextRole === 'Admin Tim ReWear') {
      setActivePage('admin');
      setToastMessage('Beralih ke tampilan Admin Tim ReWear');
    } else if (nextRole === 'Pemasok Baju') {
      setActivePage('sell');
      setToastMessage('Beralih ke tampilan Pemasok Baju (Sell to ReWear)');
    } else {
      setActivePage('catalog');
      setToastMessage('Beralih ke tampilan Pembeli');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    setActivePage('catalog');
    if (activeRole !== 'Pembeli') {
      setActiveRole('Pembeli');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoWeeklyDrop = () => {
    setFilters({ ...INITIAL_FILTERS, weeklyDropOnly: true });
    setActivePage('catalog');
    if (activeRole !== 'Pembeli') {
      setActiveRole('Pembeli');
    }
    scrollToTarget('katalog-grid');
  };

  const handleGoAllProducts = () => {
    setFilters(INITIAL_FILTERS);
    setActivePage('catalog');
    if (activeRole !== 'Pembeli') {
      setActiveRole('Pembeli');
    }
    scrollToTarget('katalog-grid');
  };

  const handleGoAbout = () => {
    setActivePage('catalog');
    scrollToTarget('about-rewear');
  };

  const handleGoSell = () => {
    setActivePage('sell');
    if (activeRole === 'Admin Tim ReWear') {
      setActiveRole('Pemasok Baju');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoOrders = () => {
    setActivePage('orders');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoAdmin = () => {
    setActivePage('admin');
    setActiveRole('Admin Tim ReWear');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoAccount = () => {
    setActivePage('account');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLoginPage = () => {
    setActivePage('account');
    setAuthPromptRequest({
      mode: 'login',
      notice: 'Silakan login untuk melihat riwayat transaksi Anda.',
      nonce: Date.now(),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRequireAuthForCheckout = () => {
    const notice =
      'Silakan Login atau Daftar akun terlebih dahulu untuk melanjutkan checkout';
    setPendingCheckout(true);
    setCartOpen(false);
    setActivePage('account');
    setAuthPromptRequest({
      mode: 'login',
      notice,
      nonce: Date.now(),
    });
    setToastMessage(notice);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = (payload: {
    email: string;
    password: string;
  }): string | null => {
    const matched = users.find(
      (u) =>
        u.email.toLowerCase() === payload.email.toLowerCase() &&
        u.password === payload.password
    );
    if (!matched) {
      return 'Email atau password tidak sesuai. Gunakan akun demo pembeli@rewear.id / 123456 atau daftar baru.';
    }
    setCurrentUserId(matched.id);
    setActiveRole(matched.role);
    if (pendingCheckout) {
      setPendingCheckout(false);
      setAuthPromptRequest(null);
      setCartOpen(true);
      setToastMessage(
        `Selamat datang kembali, ${matched.fullName}! Keranjang belanja dibuka kembali untuk melanjutkan checkout.`
      );
    } else {
      setToastMessage(`Selamat datang kembali, ${matched.fullName}!`);
    }
    return null;
  };

  const handleSignup = (payload: {
    fullName: string;
    email: string;
    whatsapp: string;
    password: string;
    role: UserRole;
  }): string | null => {
    const exists = users.some(
      (u) => u.email.toLowerCase() === payload.email.toLowerCase()
    );
    if (exists) {
      return 'Email sudah terdaftar. Silakan masuk melalui tab Login.';
    }
    const newUser: AuthUser = {
      id: `usr-${Date.now()}`,
      fullName: payload.fullName,
      email: payload.email,
      whatsapp: payload.whatsapp,
      password: payload.password,
      role: payload.role,
      createdAt: formatNowLabel(),
    };
    setUsers((prev) => [newUser, ...prev]);
    setCurrentUserId(newUser.id);
    setActiveRole(newUser.role);
    if (pendingCheckout) {
      setPendingCheckout(false);
      setAuthPromptRequest(null);
      setCartOpen(true);
      setToastMessage(
        `Akun ${newUser.fullName} berhasil dibuat! Keranjang belanja dibuka kembali untuk melanjutkan checkout.`
      );
    } else {
      setToastMessage(`Akun ${newUser.fullName} berhasil dibuat!`);
    }
    return null;
  };

  const handleLogout = () => {
    setCurrentUserId(null);
    setPendingCheckout(false);
    setAuthPromptRequest(null);
    setToastMessage('Kamu telah keluar dari akun.');
  };

  const handleToggleWishlist = (productId: string) => {
    if (!currentUser) {
      setToastMessage(
        'Silakan login di My Account untuk menyimpan item ke wishlist Anda.'
      );
      return;
    }
    const product = products.find((p) => p.id === productId);
    const userId = currentUser.id;
    setWishlistsByUser((prev) => {
      const currentList = prev[userId] || [];
      const exists = currentList.includes(productId);
      const nextList = exists
        ? currentList.filter((id) => id !== productId)
        : [productId, ...currentList];
      if (product) {
        setToastMessage(
          exists
            ? `${product.name} dihapus dari wishlist.`
            : `${product.name} disimpan ke wishlist.`
        );
      }
      return {
        ...prev,
        [userId]: nextList,
      };
    });
  };

  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
    setActivePage('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (product: Product) => {
    if (product.stockStatus === 'Sold') return;
    setCartIds((prev) => {
      if (prev.includes(product.id)) return prev;
      return [...prev, product.id];
    });
    setToastMessage(`${product.name} ditambahkan ke keranjang.`);
  };

  const handleRemoveFromCart = (productId: string) => {
    setCartIds((prev) => prev.filter((id) => id !== productId));
  };

  const handleCheckout = (payload: {
    customerName: string;
    whatsapp: string;
    shippingAddress: string;
    shippingArea: ShippingArea;
    courier: ShippingCourier;
    shippingCost: number;
    promoCode: string;
  }) => {
    if (cartItems.length === 0) return;
    if (!currentUser) {
      handleRequireAuthForCheckout();
      return;
    }

    const totals = calculateCartTotals(
      cartItems,
      payload.promoCode,
      payload.shippingCost
    );
    const newOrder: Order = {
      id: `ORD-RW-${String(202600 + orders.length + 1)}`,
      userId: currentUser.id,
      customerEmail: currentUser.email,
      customerName: payload.customerName,
      whatsapp: payload.whatsapp,
      shippingAddress: payload.shippingAddress,
      shippingArea: payload.shippingArea,
      courier: payload.courier,
      shippingCost: totals.shippingCost,
      items: cartItems.map((item) => ({
        productId: item.id,
        productName: item.name,
        brand: item.brand,
        price: item.price,
        size: item.size,
        imageUrl: item.imageUrl,
        illustrationKey: item.illustrationKey,
        reviewed: false,
      })),
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      promoCodeApplied: totals.appliedCode,
      total: totals.total,
      status: 'Menunggu Konfirmasi',
      createdAt: formatNowLabel(),
    };

    const purchasedIds = new Set(cartItems.map((i) => i.id));
    setProducts((prev) =>
      prev.map((p) =>
        purchasedIds.has(p.id) ? { ...p, stockStatus: 'Sold' } : p
      )
    );
    setOrders((prev) => [newOrder, ...prev]);
    setCartIds([]);
    setCheckoutDraft(INITIAL_CHECKOUT_DRAFT);
    setPendingCheckout(false);
    setCartOpen(false);
    setActivePage('account');
    setToastMessage(`Pesanan ${newOrder.id} berhasil dibuat!`);
  };

  const handleSubmitReview = (payload: {
    orderId: string;
    productId: string;
    authorName: string;
    rating: number;
    comment: string;
  }) => {
    const today = new Date().toISOString().slice(0, 10);
    setProducts((prev) =>
      prev.map((p) =>
        p.id === payload.productId
          ? {
              ...p,
              reviews: [
                {
                  id: `rev-${Date.now()}`,
                  authorName: payload.authorName,
                  rating: payload.rating,
                  comment: payload.comment,
                  createdAt: today,
                },
                ...p.reviews,
              ],
            }
          : p
      )
    );
    setOrders((prev) =>
      prev.map((order) =>
        order.id === payload.orderId
          ? {
              ...order,
              items: order.items.map((item) =>
                item.productId === payload.productId
                  ? { ...item, reviewed: true }
                  : item
              ),
            }
          : order
      )
    );
    setToastMessage('Ulasan berhasil disimpan dan tampil di halaman produk!');
  };

  const handleSubmitSell = (
    payload: Omit<
      SellSubmission,
      'id' | 'status' | 'submittedAt' | 'estimatedCashback'
    >
  ) => {
    const currentSupplierCount = Math.min(
      EARLY_SUPPLIER_LIMIT,
      10 + sellSubmissions.length
    );
    const estimatedCashback = calculateSellCashback(
      payload.quantity,
      currentSupplierCount
    );
    const newSubmission: SellSubmission = {
      ...payload,
      id: `SELL-RW-${101 + sellSubmissions.length}`,
      userId: currentUser?.id,
      sellerEmail: currentUser?.email,
      estimatedCashback,
      status: 'Menunggu Kurasi',
      submittedAt: formatNowLabel(),
    };
    setSellSubmissions((prev) => [newSubmission, ...prev]);
    setToastMessage(`Pengajuan ${newSubmission.id} diterima tim kurasi!`);
  };

  const handleAddProduct = (
    payload: Omit<Product, 'id' | 'reviews' | 'weeklyDrop'>
  ) => {
    const newProduct: Product = {
      ...payload,
      id: `rw-${Date.now().toString().slice(-4)}`,
      weeklyDrop: true,
      reviews: [],
    };
    setProducts((prev) => [newProduct, ...prev]);
    setToastMessage(`${newProduct.name} ditambahkan ke katalog!`);
  };

  const handleToggleProductStock = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? { ...p, stockStatus: p.stockStatus === 'Ready' ? 'Sold' : 'Ready' }
          : p
      )
    );
  };

  const handleAdvanceOrderStatus = (
    orderId: string,
    nextStatus: OrderStatus
  ) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    setToastMessage(`Status pesanan ${orderId} diubah ke ${nextStatus}.`);
  };

  const handleCancelOrder = (orderId: string) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder || targetOrder.status !== 'Menunggu Konfirmasi') return;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: 'Dibatalkan', cancelledAt: formatNowLabel() }
          : o
      )
    );
    setProducts((prev) => restoreProductsStockForOrder(prev, targetOrder));
    setToastMessage(
      `Pesanan ${orderId} dibatalkan dan stok produk dikembalikan ke Ready.`
    );
  };

  const handleRequestReturn = (
    orderId: string,
    payload: {
      reason: ReturnReason;
      notes: string;
      photoFileName?: string;
      photoPreviewUrl?: string;
    }
  ) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder || targetOrder.status !== 'Selesai') return;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'Pengajuan Retur',
              returnRequest: {
                reason: payload.reason,
                notes: payload.notes,
                photoFileName: payload.photoFileName,
                photoPreviewUrl: payload.photoPreviewUrl,
                submittedAt: formatNowLabel(),
              },
            }
          : o
      )
    );
    setToastMessage(
      `Pengajuan retur pesanan ${orderId} dikirim untuk ditinjau Admin.`
    );
  };

  const handleApproveReturn = (orderId: string) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder || targetOrder.status !== 'Pengajuan Retur') return;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'Diretur (Dana Dikembalikan)',
              returnRequest: o.returnRequest
                ? {
                    ...o.returnRequest,
                    decisionNote:
                      'Retur disetujui Admin Tim ReWear — dana dikembalikan & stok produk kembali Ready.',
                  }
                : undefined,
            }
          : o
      )
    );
    setProducts((prev) => restoreProductsStockForOrder(prev, targetOrder));
    setToastMessage(
      `Retur ${orderId} disetujui. Dana dikembalikan dan stok produk kembali Ready.`
    );
  };

  const handleRejectReturn = (orderId: string) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder || targetOrder.status !== 'Pengajuan Retur') return;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'Selesai',
              returnRequest: o.returnRequest
                ? {
                    ...o.returnRequest,
                    decisionNote:
                      'Pengajuan retur ditolak oleh Admin Tim ReWear setelah peninjauan kurasi.',
                  }
                : undefined,
            }
          : o
      )
    );
    setToastMessage(
      `Retur ${orderId} ditolak. Status pesanan dikembalikan ke Selesai.`
    );
  };

  const handleAdvanceSellStatus = (
    submissionId: string,
    nextStatus: SellSubmissionStatus
  ) => {
    setSellSubmissions((prev) =>
      prev.map((s) =>
        s.id === submissionId ? { ...s, status: nextStatus } : s
      )
    );
    setToastMessage(`Pengajuan ${submissionId} diperbarui: ${nextStatus}.`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C241E]">
      <Navbar
        activePage={activePage}
        onGoHome={handleGoHome}
        onGoWeeklyDrop={handleGoWeeklyDrop}
        onGoAllProducts={handleGoAllProducts}
        onGoSell={handleGoSell}
        onGoAbout={handleGoAbout}
        onGoOrders={handleGoOrders}
        onGoAdmin={handleGoAdmin}
        onGoAccount={handleGoAccount}
        currentUser={currentUser}
        activeRole={activeRole}
        onRoleChange={handleRoleChange}
        cartCount={cartItems.length}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {activePage === 'catalog' && (
          <CatalogView
            products={products}
            filteredProducts={filteredProducts}
            filters={filters}
            onFilterChange={setFilters}
            onResetFilters={() => setFilters(INITIAL_FILTERS)}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            cartIds={cartIds}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onGoToSell={handleGoSell}
            promoDismissed={promoDismissed}
            onDismissPromo={() => setPromoDismissed(true)}
          />
        )}

        {activePage === 'detail' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            isInCart={cartIds.includes(selectedProduct.id)}
            isWishlisted={wishlistIds.includes(selectedProduct.id)}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            onBack={handleGoAllProducts}
            onOpenCart={() => setCartOpen(true)}
          />
        )}

        {activePage === 'detail' && !selectedProduct && (
          <div className="mx-auto max-w-4xl px-4 py-16 text-center space-y-4">
            <p className="font-display text-xl font-bold">
              Produk tidak ditemukan
            </p>
            <button
              type="button"
              onClick={handleGoAllProducts}
              className="px-4 py-2 rounded-lg bg-[#334B3B] text-white text-xs font-semibold cursor-pointer"
            >
              Kembali ke Katalog
            </button>
          </div>
        )}

        {activePage === 'sell' && (
          <SellToReWearView
            submissions={accountSellSubmissions}
            totalSubmissionCount={sellSubmissions.length}
            isLoggedIn={Boolean(currentUser)}
            onGoLogin={handleOpenLoginPage}
            onSubmitSell={handleSubmitSell}
          />
        )}

        {activePage === 'orders' && (
          <OrderHistoryView
            orders={accountOrders}
            isLoggedIn={Boolean(currentUser)}
            onGoLogin={handleOpenLoginPage}
            onSubmitReview={handleSubmitReview}
            onGoToCatalog={handleGoAllProducts}
          />
        )}

        {activePage === 'account' && (
          <MyAccountView
            currentUser={currentUser}
            orders={accountOrders}
            wishlistProducts={wishlistProducts}
            sellSubmissions={accountSellSubmissions}
            cartIds={cartIds}
            authPromptRequest={authPromptRequest}
            onLogin={handleLogin}
            onSignup={handleSignup}
            onLogout={handleLogout}
            onSubmitReview={handleSubmitReview}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            onGoToCatalog={handleGoAllProducts}
            onGoToSell={handleGoSell}
            onGoToAdmin={handleGoAdmin}
            onOpenCart={() => setCartOpen(true)}
            onCancelOrder={handleCancelOrder}
            onRequestReturn={handleRequestReturn}
          />
        )}

        {activePage === 'admin' && (
          <AdminDashboardView
            products={products}
            orders={orders}
            sellSubmissions={sellSubmissions}
            onAddProduct={handleAddProduct}
            onToggleProductStock={handleToggleProductStock}
            onAdvanceOrderStatus={handleAdvanceOrderStatus}
            onApproveReturn={handleApproveReturn}
            onRejectReturn={handleRejectReturn}
            onAdvanceSellStatus={handleAdvanceSellStatus}
          />
        )}
      </main>

      <footer className="border-t border-[#E4E0D8] bg-[#F2EFE8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5A625B]">
          <div>
            <span className="font-display font-bold text-sm text-[#1C241E]">
              REWEAR
            </span>{' '}
            · Pakaian Preloved Domestik Terkurasi · Surabaya & Sidoarjo
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={handleGoAllProducts}
              className="hover:text-[#1C241E] transition-colors cursor-pointer"
            >
              All Products
            </button>
            <button
              type="button"
              onClick={handleGoSell}
              className="hover:text-[#1C241E] transition-colors cursor-pointer"
            >
              Sell to ReWear
            </button>
            <button
              type="button"
              onClick={handleGoOrders}
              className="hover:text-[#1C241E] transition-colors cursor-pointer"
            >
              Lacak Pesanan
            </button>
            <button
              type="button"
              onClick={handleGoAccount}
              className="hover:text-[#1C241E] transition-colors cursor-pointer"
            >
              My Account
            </button>
            <button
              type="button"
              onClick={handleGoAdmin}
              className="hover:text-[#1C241E] transition-colors cursor-pointer"
            >
              Dashboard Admin
            </button>
          </div>
        </div>
      </footer>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        currentUser={currentUser}
        checkoutDraft={checkoutDraft}
        onDraftChange={setCheckoutDraft}
        onRequireAuthForCheckout={handleRequireAuthForCheckout}
        onRemoveItem={handleRemoveFromCart}
        onCheckout={handleCheckout}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-50 rounded-lg bg-[#1C241E] text-[#FAF9F6] px-4 py-2.5 text-xs font-medium shadow-lg border border-white/10 flex items-center justify-between gap-3"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Tutup notifikasi"
            className="text-[#FAF9F6]/70 hover:text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}
    </div>
  );
}

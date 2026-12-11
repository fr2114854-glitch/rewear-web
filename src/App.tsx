import { useEffect, useMemo, useState } from 'react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { Navbar, type ActivePage } from './components/Navbar';
import { OrderHistoryView } from './components/OrderHistoryView';
import { ProductDetailView } from './components/ProductDetailView';
import { SellToReWearView } from './components/SellToReWearView';
import type {
  Order,
  OrderStatus,
  Product,
  ProductFilterCriteria,
  SellSubmission,
  SellSubmissionStatus,
  UserRole,
} from './types';
import {
  loadCartIds,
  loadOrders,
  loadProducts,
  loadPromoDismissed,
  loadRole,
  loadSellSubmissions,
  saveCartIds,
  saveOrders,
  saveProducts,
  savePromoDismissed,
  saveRole,
  saveSellSubmissions,
} from './utils/storage';
import {
  calculateCartTotals,
  calculateSellCashback,
  EARLY_SUPPLIER_LIMIT,
  filterProducts,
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

function formatNowLabel(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => loadProducts());
  const [cartIds, setCartIds] = useState<string[]>(() => loadCartIds());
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
    promoCode: string;
  }) => {
    if (cartItems.length === 0) return;

    const totals = calculateCartTotals(cartItems, payload.promoCode);
    const newOrder: Order = {
      id: `ORD-RW-${String(202600 + orders.length + 1)}`,
      customerName: payload.customerName,
      whatsapp: payload.whatsapp,
      shippingAddress: payload.shippingAddress,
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
      status: 'Diproses',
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
    setCartOpen(false);
    setActivePage('orders');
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
            onGoToSell={handleGoSell}
            promoDismissed={promoDismissed}
            onDismissPromo={() => setPromoDismissed(true)}
          />
        )}

        {activePage === 'detail' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            isInCart={cartIds.includes(selectedProduct.id)}
            onAddToCart={handleAddToCart}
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
            submissions={sellSubmissions}
            onSubmitSell={handleSubmitSell}
          />
        )}

        {activePage === 'orders' && (
          <OrderHistoryView
            orders={orders}
            onSubmitReview={handleSubmitReview}
            onGoToCatalog={handleGoAllProducts}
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

import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AuthUser, UserRole } from '../types';

export type ActivePage =
  | 'catalog'
  | 'detail'
  | 'sell'
  | 'orders'
  | 'admin'
  | 'account';

interface NavbarProps {
  activePage: ActivePage;
  onGoHome: () => void;
  onGoWeeklyDrop: () => void;
  onGoAllProducts: () => void;
  onGoSell: () => void;
  onGoAbout: () => void;
  onGoOrders: () => void;
  onGoAdmin: () => void;
  onGoAccount: () => void;
  currentUser: AuthUser | null;
  activeRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export function Navbar({
  activePage,
  onGoHome,
  onGoWeeklyDrop,
  onGoAllProducts,
  onGoSell,
  onGoAbout,
  onGoOrders,
  onGoAdmin,
  onGoAccount,
  currentUser,
  activeRole,
  onRoleChange,
  cartCount,
  onOpenCart,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isTransparentHeroNav =
    activePage === 'catalog' && !scrolled && !mobileMenuOpen;

  const navItems: {
    id: string;
    label: string;
    action: () => void;
    active: boolean;
  }[] = [
    {
      id: 'home',
      label: 'HOME',
      action: onGoHome,
      active: activePage === 'catalog' && !scrolled,
    },
    {
      id: 'weekly-drop',
      label: 'WEEKLY DROP',
      action: onGoWeeklyDrop,
      active: false,
    },
    {
      id: 'all-products',
      label: 'ALL PRODUCTS',
      action: onGoAllProducts,
      active: activePage === 'detail',
    },
    {
      id: 'sell',
      label: 'SELL TO REWEAR',
      action: onGoSell,
      active: activePage === 'sell',
    },
    {
      id: 'about',
      label: 'ABOUT',
      action: onGoAbout,
      active: false,
    },
  ];

  const handleAction = (fn: () => void) => {
    fn();
    setMobileMenuOpen(false);
  };

  return (
    <div
      className={`${
        activePage === 'catalog' ? 'fixed inset-x-0 top-0' : 'sticky top-0'
      } z-40 transition-colors duration-200 ${
        isTransparentHeroNav
          ? 'bg-gradient-to-b from-[#1C241E]/65 to-transparent text-white border-b border-transparent'
          : 'bg-[#FAF9F6]/95 backdrop-blur-sm text-[#1C241E] border-b border-[#E4E0D8]'
      }`}
    >
      <header className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleAction(onGoHome)}
          className="font-display text-xl font-bold tracking-[0.06em] uppercase whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A6B53]"
        >
          REWEAR
        </button>

        {/* Zone 2: Concise Uppercase Nav Links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden lg:flex items-center gap-6 text-[11px] font-semibold tracking-[0.14em]"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleAction(item.action)}
              className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
                isTransparentHeroNav
                  ? item.active
                    ? 'border-white text-white'
                    : 'border-transparent text-white/85 hover:text-white hover:border-white/70'
                  : item.active
                    ? 'border-[#1C241E] text-[#1C241E]'
                    : 'border-transparent text-[#555E57] hover:text-[#1C241E] hover:border-[#C9C3B8]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: IDR Indicator, Orders, Role Switcher & Cart */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          <span
            aria-label="Mata uang Rupiah Indonesia"
            className={`hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold tracking-wider whitespace-nowrap ${
              isTransparentHeroNav ? 'text-white/90' : 'text-[#4E564F]'
            }`}
          >
            IDR
          </span>

          <button
            type="button"
            onClick={() => handleAction(onGoOrders)}
            className={`hidden sm:inline-flex items-center text-[11px] font-semibold tracking-[0.1em] uppercase whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
              activePage === 'orders'
                ? isTransparentHeroNav
                  ? 'border-white text-white'
                  : 'border-[#1C241E] text-[#1C241E]'
                : isTransparentHeroNav
                  ? 'border-transparent text-white/85 hover:text-white'
                  : 'border-transparent text-[#555E57] hover:text-[#1C241E]'
            }`}
          >
            PESANAN
          </button>

          {activeRole === 'Admin Tim ReWear' && (
            <button
              type="button"
              onClick={() => handleAction(onGoAdmin)}
              className={`hidden sm:inline-flex items-center text-[11px] font-semibold tracking-[0.1em] uppercase whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
                activePage === 'admin'
                  ? isTransparentHeroNav
                    ? 'border-white text-white'
                    : 'border-[#1C241E] text-[#1C241E]'
                  : isTransparentHeroNav
                    ? 'border-transparent text-white/85 hover:text-white'
                    : 'border-transparent text-[#555E57] hover:text-[#1C241E]'
              }`}
            >
              ADMIN
            </button>
          )}

          <div className="hidden sm:block">
            <label htmlFor="role-switcher" className="sr-only">
              Peran Pengguna
            </label>
            <select
              id="role-switcher"
              aria-label="Ganti peran pengguna"
              value={activeRole}
              onChange={(e) => onRoleChange(e.target.value as UserRole)}
              className={`h-8 px-2.5 text-[11px] font-medium border focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6B53] cursor-pointer ${
                isTransparentHeroNav
                  ? 'bg-[#1C241E]/55 text-white border-white/40'
                  : 'bg-[#F2EFE8] text-[#1C241E] border-[#D8D3C8]'
              }`}
            >
              <option value="Pembeli" className="text-[#1C241E] bg-white">
                Pembeli
              </option>
              <option value="Pemasok Baju" className="text-[#1C241E] bg-white">
                Pemasok Baju
              </option>
              <option
                value="Admin Tim ReWear"
                className="text-[#1C241E] bg-white"
              >
                Admin Tim ReWear
              </option>
            </select>
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Buka keranjang belanja, ${cartCount} barang`}
            className={`inline-flex items-center gap-1.5 h-8 px-3 text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              isTransparentHeroNav
                ? 'border-white/65 bg-black/25 text-white hover:bg-white hover:text-[#1C241E]'
                : 'border-[#334B3B] bg-[#334B3B] text-[#FAF9F6] hover:bg-[#273B2E]'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">CART</span>
            <span className="font-mono tabular-nums">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => handleAction(onGoAccount)}
            aria-label={
              currentUser
                ? `My Account (${currentUser.fullName})`
                : 'My Account'
            }
            title={currentUser ? `My Account (${currentUser.fullName})` : 'My Account'}
            className={`relative inline-flex items-center justify-center h-8 w-8 transition-colors shrink-0 cursor-pointer border ${
              activePage === 'account'
                ? isTransparentHeroNav
                  ? 'border-white bg-white text-[#1C241E]'
                  : 'border-[#1C241E] bg-[#1C241E] text-[#FAF9F6]'
                : isTransparentHeroNav
                  ? 'border-transparent text-white/90 hover:text-white hover:border-white/50'
                  : 'border-transparent text-[#1C241E] hover:bg-[#EFECE6]'
            }`}
          >
            <User className="h-4 w-4" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className={`lg:hidden inline-flex items-center justify-center h-8 w-8 border transition-colors ${
              isTransparentHeroNav
                ? 'border-white/50 text-white hover:bg-white/10'
                : 'border-[#D8D3C8] text-[#1C241E] hover:bg-[#F0ECE3]'
            }`}
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <nav
          aria-label="Navigasi mobile"
          className="lg:hidden border-t border-[#E4E0D8] bg-[#FAF9F6] text-[#1C241E] px-4 py-4 flex flex-col gap-1.5 shadow-lg"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleAction(item.action)}
              className="w-full text-left px-3 py-2 text-xs font-semibold tracking-[0.12em] uppercase hover:bg-[#EFECE6]"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleAction(onGoOrders)}
            className="w-full text-left px-3 py-2 text-xs font-semibold tracking-[0.12em] uppercase hover:bg-[#EFECE6]"
          >
            PESANAN
          </button>
          <button
            type="button"
            onClick={() => handleAction(onGoAccount)}
            className="w-full text-left px-3 py-2 text-xs font-semibold tracking-[0.12em] uppercase hover:bg-[#EFECE6]"
          >
            MY ACCOUNT
          </button>
          <button
            type="button"
            onClick={() => handleAction(onGoAdmin)}
            className="w-full text-left px-3 py-2 text-xs font-semibold tracking-[0.12em] uppercase hover:bg-[#EFECE6]"
          >
            ADMIN
          </button>

          <div className="pt-2 mt-1 border-t border-[#E4E0D8] flex items-center justify-between gap-3 px-3">
            <span className="text-[11px] font-mono font-semibold text-[#5A625B]">
              IDR · Peran:
            </span>
            <select
              aria-label="Pilih peran mobile"
              value={activeRole}
              onChange={(e) => {
                onRoleChange(e.target.value as UserRole);
                setMobileMenuOpen(false);
              }}
              className="h-8 px-2 border border-[#D8D3C8] bg-white text-xs font-medium text-[#1C241E]"
            >
              <option value="Pembeli">Pembeli</option>
              <option value="Pemasok Baju">Pemasok Baju</option>
              <option value="Admin Tim ReWear">Admin Tim ReWear</option>
            </select>
          </div>
        </nav>
      )}
    </div>
  );
}

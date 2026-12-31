import React, { useEffect, useState } from 'react';
import {
  Heart,
  Menu,
  Search,
  Shield,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { AppRoute } from '../../types/store';
import { GnizzyLogo } from './GnizzyLogo';

const NAV_ITEMS: { label: string; route: AppRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'Shop', route: 'shop' },
  { label: 'Combos', route: 'combos' },
  { label: 'About', route: 'about' },
  { label: 'Support', route: 'support' },
];

export const Header: React.FC = () => {
  const {
    state,
    route,
    navigate,
    setSearchOpen,
    cartTotals,
    wishlistIds,
    activeCustomer,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleMobileNav = (target: AppRoute) => {
    setMobileMenuOpen(false);
    navigate(target);
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Slim dark-forest announcement bar with subtle champagne-gold shimmer */}
      <div className="shimmer-bar bg-[#0B1512] text-[#F5F4F0]/90 border-b border-[#D5AF76]/18">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-center text-center">
          <p className="text-[11px] sm:text-xs tracking-[0.06em] truncate">
            {state.banners.announcementText}
          </p>
        </div>
      </div>

      {/* Modern floating scroll-reactive emerald glass navigation bar */}
      <div
        className={`w-full transition-all duration-300 ease-out border-b ${
          scrolled
            ? 'bg-[#0F1F1B]/90 backdrop-blur-2xl border-[#D5AF76]/30 shadow-[0_18px_46px_rgba(4,10,8,0.48)] py-0'
            : 'bg-gradient-to-b from-[#0E1B18]/92 via-[#152722]/82 to-[#172824]/70 backdrop-blur-xl border-[#D5AF76]/18 shadow-[0_10px_28px_rgba(4,10,8,0.28)] py-0.5'
        }`}
      >
        <div
          className={`max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 transition-all duration-300 ${
            scrolled ? 'h-16' : 'h-[72px]'
          }`}
        >
          {/* Left: Mobile menu + Original matte-white GNIZZY logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="md:hidden w-9 h-9 rounded-full glass-nav-island flex items-center justify-center text-[#F5F4F0] hover:text-[#D5AF76] transition-colors"
            >
              <Menu className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => navigate('home')}
              className="group flex items-center py-1 shrink-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D5AF76] rounded-sm transition-transform duration-200 hover:scale-[1.02]"
              aria-label="GNIZZY Home"
            >
              <GnizzyLogo
                variant="matte-white"
                heightClass={scrolled ? 'h-8 sm:h-9' : 'h-8 sm:h-9 md:h-10'}
              />
            </button>
          </div>

          {/* Center: Modern frosted glass navigation island */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-1 p-1 rounded-full glass-nav-island"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                route === item.route ||
                (item.route === 'shop' && route === 'product');
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => navigate(item.route)}
                  className={`relative px-5 py-2 rounded-full text-[12px] tracking-[0.09em] uppercase whitespace-nowrap shrink-0 transition-all duration-200 ${
                    isActive
                      ? 'bg-[#D5AF76] text-[#12201C] font-semibold shadow-[0_6px_18px_rgba(213,175,118,0.34)]'
                      : 'text-[#F5F4F0]/86 hover:text-[#FAFAFA] hover:bg-white/8'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Circular frosted glass utility controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="w-9 h-9 rounded-full glass-nav-island flex items-center justify-center text-[#F5F4F0]/90 hover:text-[#D5AF76] hover:border-[#D5AF76]/45 transition-all"
            >
              <Search className="w-[17px] h-[17px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => navigate('account', { accountTab: 'wishlist' })}
              aria-label="Wishlist"
              className="hidden sm:flex relative w-9 h-9 rounded-full glass-nav-island items-center justify-center text-[#F5F4F0]/90 hover:text-[#D5AF76] hover:border-[#D5AF76]/45 transition-all"
            >
              <Heart className="w-[17px] h-[17px]" strokeWidth={1.6} />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#D5AF76] text-[#12201C] text-[10px] font-price font-bold flex items-center justify-center leading-none shadow-sm">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('account')}
              aria-label={activeCustomer ? `Account (${activeCustomer.fullName})` : 'Account'}
              className={`w-9 h-9 rounded-full glass-nav-island flex items-center justify-center transition-all hover:border-[#D5AF76]/45 ${
                route === 'account'
                  ? 'text-[#D5AF76] border-[#D5AF76]/55'
                  : 'text-[#F5F4F0]/90 hover:text-[#D5AF76]'
              }`}
            >
              <User className="w-[17px] h-[17px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => navigate('admin')}
              aria-label="Admin Portal (Demo)"
              title="Admin Portal (Demo)"
              className="hidden lg:flex w-9 h-9 rounded-full glass-nav-island items-center justify-center text-[#D5AF76]/85 hover:text-[#FAFAFA] hover:border-[#D5AF76]/55 transition-all"
            >
              <Shield className="w-[16px] h-[16px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => navigate('cart')}
              aria-label={`Shopping bag with ${cartTotals.itemCount} items`}
              className={`relative h-9 pl-3 pr-3.5 rounded-full flex items-center gap-2 transition-all border ${
                cartTotals.itemCount > 0 || route === 'cart'
                  ? 'bg-[#D5AF76] text-[#12201C] border-[#D5AF76] font-semibold shadow-[0_8px_20px_rgba(213,175,118,0.28)]'
                  : 'glass-nav-island text-[#F5F4F0] hover:border-[#D5AF76]/45'
              }`}
            >
              <ShoppingBag className="w-[16px] h-[16px]" strokeWidth={1.7} />
              <span className="font-price text-xs leading-none">{cartTotals.itemCount}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile slide-over frosted glass drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-[#0A1411]/75 backdrop-blur-sm flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-[295px] max-w-[84vw] h-full glass-emerald text-[#F5F4F0] flex flex-col border-r border-[#D5AF76]/25 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 h-16 border-b border-white/10">
              <GnizzyLogo variant="matte-white" heightClass="h-8" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-2 -mr-2 text-[#F5F4F0]/80 hover:text-[#D5AF76]"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-5 py-6 space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const isActive = route === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleMobileNav(item.route)}
                    className={`w-full flex items-center justify-between py-3 px-4 rounded-full text-left text-sm tracking-[0.06em] uppercase transition-colors ${
                      isActive
                        ? 'bg-[#D5AF76] text-[#12201C] font-semibold'
                        : 'text-[#F5F4F0]/90 hover:bg-white/8'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <div className="pt-4 mt-4 border-t border-white/12 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('account', { accountTab: 'wishlist' });
                  }}
                  className="w-full flex items-center justify-between py-2.5 px-3 text-left text-sm text-[#F5F4F0]/88"
                >
                  <span>Wishlist</span>
                  <span className="font-price text-xs text-[#D5AF76]">{wishlistIds.length}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleMobileNav('account')}
                  className="w-full flex items-center justify-between py-2.5 px-3 text-left text-sm text-[#F5F4F0]/88"
                >
                  <span>Account</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleMobileNav('admin')}
                  className="w-full flex items-center justify-between py-2.5 px-3 text-left text-sm text-[#D5AF76]"
                >
                  <span>Admin Portal (Demo)</span>
                </button>
              </div>
            </nav>

            <div className="px-5 py-4 border-t border-white/10 text-xs text-[#F5F4F0]/60 leading-relaxed">
              Interactive prototype · Simulated local store &amp; demo pricing.
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

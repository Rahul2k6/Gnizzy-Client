import React, { useState } from 'react';
import {
  Heart,
  Menu,
  Search,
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

  const handleMobileNav = (target: AppRoute) => {
    setMobileMenuOpen(false);
    navigate(target);
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Slim dark-green announcement bar */}
      <div className="bg-[#0F1B18] text-[#F5F4F0]/90 border-b border-[#D5AF76]/15">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-center text-center">
          <p className="text-[11px] sm:text-xs tracking-[0.05em] truncate">
            {state.banners.announcementText}
          </p>
        </div>
      </div>

      {/* Main sticky frosted emerald glass header with full matte-white GNIZZY logo */}
      <div className="bg-[#172824]/86 backdrop-blur-xl text-[#F5F4F0] border-b border-[#D5AF76]/22 shadow-[0_12px_36px_rgba(7,14,12,0.34)]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-4 md:gap-8">
          {/* Left: Mobile hamburger + Brand logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="md:hidden p-2 -ml-2 text-[#F5F4F0] hover:text-[#D5AF76] transition-colors"
            >
              <Menu className="w-5 h-5" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center py-1 shrink-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D5AF76] rounded-sm"
              aria-label="GNIZZY Home"
            >
              <GnizzyLogo
                variant="matte-white"
                heightClass="h-8 sm:h-9 md:h-10"
              />
            </button>
          </div>

          {/* Center: Single-line primary navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-7 lg:gap-10"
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
                  className={`relative py-2 text-[13px] tracking-[0.08em] uppercase whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    isActive
                      ? 'text-[#D5AF76] font-medium'
                      : 'text-[#F5F4F0]/86 hover:text-[#FAFAFA]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#D5AF76] shadow-[0_0_8px_rgba(213,175,118,0.65)]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Action icons inside subtle glass cluster */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="p-2 text-[#F5F4F0]/90 hover:text-[#D5AF76] transition-colors rounded-full hover:bg-white/6"
            >
              <Search className="w-[19px] h-[19px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => navigate('account', { accountTab: 'wishlist' })}
              aria-label="Wishlist"
              className="hidden sm:inline-flex relative p-2 text-[#F5F4F0]/90 hover:text-[#D5AF76] transition-colors rounded-full hover:bg-white/6"
            >
              <Heart className="w-[19px] h-[19px]" strokeWidth={1.6} />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-[#D5AF76] text-[#172824] text-[10px] font-price font-semibold flex items-center justify-center leading-none">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('account')}
              aria-label={activeCustomer ? `Account (${activeCustomer.fullName})` : 'Account'}
              className={`p-2 transition-colors rounded-full hover:bg-white/6 ${
                route === 'account'
                  ? 'text-[#D5AF76]'
                  : 'text-[#F5F4F0]/90 hover:text-[#D5AF76]'
              }`}
            >
              <User className="w-[19px] h-[19px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => navigate('cart')}
              aria-label={`Shopping bag with ${cartTotals.itemCount} items`}
              className={`relative p-2 transition-colors rounded-full hover:bg-white/6 ${
                route === 'cart'
                  ? 'text-[#D5AF76]'
                  : 'text-[#F5F4F0]/90 hover:text-[#D5AF76]'
              }`}
            >
              <ShoppingBag className="w-[19px] h-[19px]" strokeWidth={1.6} />
              <span
                className={`absolute top-1 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full text-[10px] font-price font-semibold flex items-center justify-center leading-none transition-colors ${
                  cartTotals.itemCount > 0
                    ? 'bg-[#D5AF76] text-[#172824]'
                    : 'bg-[#F5F4F0]/20 text-[#F5F4F0]'
                }`}
              >
                {cartTotals.itemCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile slide-over frosted glass drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-[#0B1411]/70 backdrop-blur-sm flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-[290px] max-w-[84vw] h-full glass-emerald text-[#F5F4F0] flex flex-col border-r border-[#D5AF76]/25 shadow-2xl"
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

            <nav className="flex-1 overflow-y-auto px-5 py-6 space-y-1">
              {NAV_ITEMS.map((item) => {
                const isActive = route === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleMobileNav(item.route)}
                    className={`w-full flex items-center justify-between py-3 px-2 border-b border-white/10 text-left text-base tracking-[0.04em] transition-colors ${
                      isActive ? 'text-[#D5AF76] font-medium' : 'text-[#F5F4F0]/90'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('account', { accountTab: 'wishlist' });
                }}
                className="w-full flex items-center justify-between py-3 px-2 border-b border-white/10 text-left text-base text-[#F5F4F0]/90"
              >
                <span>Wishlist</span>
                <span className="font-price text-xs text-[#D5AF76]">{wishlistIds.length}</span>
              </button>

              <button
                type="button"
                onClick={() => handleMobileNav('account')}
                className="w-full flex items-center justify-between py-3 px-2 border-b border-white/10 text-left text-base text-[#F5F4F0]/90"
              >
                <span>Account</span>
              </button>

              <button
                type="button"
                onClick={() => handleMobileNav('admin')}
                className="w-full flex items-center justify-between py-3 px-2 text-left text-sm text-[#D5AF76]/90"
              >
                <span>Admin Portal (Demo)</span>
              </button>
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

import React from 'react';
import { Home, Layers, ShoppingBag, Store, User } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { AppRoute } from '../../types/store';

const ITEMS: { label: string; route: AppRoute; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
  { label: 'Home', route: 'home', icon: Home },
  { label: 'Shop', route: 'shop', icon: Store },
  { label: 'Combos', route: 'combos', icon: Layers },
  { label: 'Cart', route: 'cart', icon: ShoppingBag },
  { label: 'Account', route: 'account', icon: User },
];

export const MobileBottomNav: React.FC = () => {
  const { route, navigate, cartTotals } = useStore();
  if (route === 'admin') return null;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-[#FAFAFA] border-t border-[#DEDEDA] shadow-[0_-4px_18px_rgba(23,40,36,0.06)]"
    >
      <div className="grid grid-cols-5 h-14">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            route === item.route || (item.route === 'shop' && route === 'product');
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => navigate(item.route)}
              className={`relative flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active ? 'text-[#172824] font-medium' : 'text-[#6E6D67]'
              }`}
            >
              {active && (
                <span className="absolute top-0 inset-x-5 h-[2px] bg-[#20372F]" />
              )}
              <div className="relative">
                <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2 : 1.6} />
                {item.route === 'cart' && cartTotals.itemCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#20372F] text-[#D5AF76] text-[9px] font-price font-semibold flex items-center justify-center">
                    {cartTotals.itemCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] tracking-[0.02em] leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

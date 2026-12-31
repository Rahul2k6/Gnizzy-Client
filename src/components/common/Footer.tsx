import React from 'react';
import { ArrowUpRight, Instagram } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { GnizzyLogo } from './GnizzyLogo';

export const Footer: React.FC = () => {
  const { navigate } = useStore();

  return (
    <footer className="relative overflow-hidden bg-[#172824] text-[#F5F4F0] border-t border-[#D5AF76]/20 pb-16 md:pb-0">
      {/* Cinematic mossy river stone & gold-rimmed botanical leaves backdrop */}
      <img
        src="/src/assets/images/footer_botanical_stone_1798732473888.jpg"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-right-bottom opacity-68 pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#0F1B18]/92 via-[#172824]/78 to-[#172824]/28 pointer-events-none"
      />

      <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-5">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center focus:outline-none"
              aria-label="GNIZZY Home"
            >
              <GnizzyLogo variant="matte-white" heightClass="h-11 sm:h-12" />
            </button>
            <p className="text-sm text-[#F5F4F0]/78 leading-relaxed max-w-xs">
              Premium plant protein crafted for your everyday routine. Simple flavours, honest
              packaging details, and dependable daily nourishment.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="inline-flex items-center gap-1.5 text-xs tracking-[0.06em] uppercase text-[#D5AF76] hover:text-[#FAFAFA] glass-emerald-subtle rounded-full px-4 py-2 transition-colors"
              >
                Open Admin Portal (Demo)
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>
            </div>
          </div>

          {/* Shop */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-sans text-xs tracking-[0.14em] uppercase text-[#D5AF76] font-medium">
              Shop
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F5F4F0]/82">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('shop', { shopCategory: 'all' })}
                  className="hover:text-[#FAFAFA] transition-colors"
                >
                  All Products
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('product', { productSlug: 'chocolate-plant-protein' })}
                  className="hover:text-[#FAFAFA] transition-colors"
                >
                  Chocolate Plant Protein
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('product', { productSlug: 'vanilla-plant-protein' })}
                  className="hover:text-[#FAFAFA] transition-colors"
                >
                  Vanilla Plant Protein
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('combos')}
                  className="hover:text-[#FAFAFA] transition-colors"
                >
                  Dual Combo
                </button>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-sans text-xs tracking-[0.14em] uppercase text-[#D5AF76] font-medium">
              Support
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F5F4F0]/82">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('support')}
                  className="hover:text-[#FAFAFA] transition-colors"
                >
                  FAQs &amp; Help
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('support')}
                  className="hover:text-[#FAFAFA] transition-colors"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('account', { accountTab: 'orders' })}
                  className="hover:text-[#FAFAFA] transition-colors"
                >
                  Track Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('shipping')}
                  className="hover:text-[#FAFAFA] transition-colors"
                >
                  Shipping &amp; Returns
                </button>
              </li>
            </ul>
          </div>

          {/* About & Legal */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-sans text-xs tracking-[0.14em] uppercase text-[#D5AF76] font-medium">
              About GNIZZY
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F5F4F0]/82">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="hover:text-[#FAFAFA] transition-colors"
                >
                  Our Story
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('privacy')}
                  className="hover:text-[#FAFAFA] transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('terms')}
                  className="hover:text-[#FAFAFA] transition-colors"
                >
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('account', { accountTab: 'rewards' })}
                  className="hover:text-[#FAFAFA] transition-colors"
                >
                  Reward Terms
                </button>
              </li>
            </ul>
          </div>

          {/* Follow */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-sans text-xs tracking-[0.14em] uppercase text-[#D5AF76] font-medium">
              Follow
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F5F4F0]/82">
              <li>
                <a
                  href="https://www.instagram.com/gnizzyofficial/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#F5F4F0]/90 hover:text-[#D5AF76] transition-colors group"
                >
                  <span className="w-8 h-8 rounded-full border border-[#D5AF76]/40 bg-[#172824]/70 flex items-center justify-center group-hover:border-[#D5AF76] group-hover:bg-[#D5AF76]/15 transition-colors">
                    <Instagram className="w-4 h-4 text-[#D5AF76]" strokeWidth={1.6} />
                  </span>
                  <span className="font-medium tracking-[0.01em]">@gnizzyofficial</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" strokeWidth={1.6} />
                </a>
              </li>
            </ul>
            <p className="text-xs text-[#F5F4F0]/55 leading-relaxed pt-1">
              Official Instagram for launches, offers &amp; community updates.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#F5F4F0]/60">
          <p>© {new Date().getFullYear()} GNIZZY. All rights reserved.</p>
          <p>
            Demonstration storefront · Local browser persistence only · Prices &amp; orders are
            simulated.
          </p>
        </div>
      </div>
    </footer>
  );
};

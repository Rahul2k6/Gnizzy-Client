import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { FAQ_ITEMS } from '../../data/seedData';
import { formatINR } from '../../utils/format';
import { ProductMedia } from './ProductMedia';

export const SearchOverlay: React.FC = () => {
  const { searchOpen, setSearchOpen, state, navigate } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, setSearchOpen]);

  const activeProducts = useMemo(() => state.products.filter((p) => p.active), [state.products]);

  const productMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return activeProducts;
    return activeProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.flavour.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(q) || v.weight.toLowerCase().includes(q))
    );
  }, [activeProducts, query]);

  const faqMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return FAQ_ITEMS.filter(
      (item) => item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
    ).slice(0, 3);
  }, [query]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#172824]/65 backdrop-blur-[2px] flex items-start justify-center pt-16 sm:pt-24 px-4"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl shadow-[0_24px_60px_rgba(23,40,36,0.28)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#DEDEDA]">
          <Search className="w-5 h-5 text-[#20372F] shrink-0" strokeWidth={1.6} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Chocolate, Vanilla, Dual Combo, 450 g, 1 kg, or SKU..."
            className="w-full bg-transparent text-[#292B29] placeholder:text-[#A6A5A0] text-base focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="p-1.5 text-[#292B29]/70 hover:text-[#172824] rounded-full hover:bg-[#ECEAE3]"
          >
            <X className="w-5 h-5" strokeWidth={1.6} />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-5 space-y-6">
          <div>
            <p className="text-xs tracking-[0.14em] uppercase text-[#6E6D67] mb-3">
              {query.trim() ? `Products (${productMatches.length})` : 'Signature Range'}
            </p>
            {productMatches.length === 0 ? (
              <p className="text-sm text-[#6E6D67] py-4">
                No products matched “{query}”. Try searching for Chocolate, Vanilla, or Dual Combo.
              </p>
            ) : (
              <div className="divide-y divide-[#ECEAE3]">
                {productMatches.map((p) => {
                  const firstActive = p.variants.find((v) => v.active) || p.variants[0];
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => navigate('product', { productSlug: p.slug })}
                      className="w-full flex items-center gap-4 py-3 text-left hover:bg-[#F5F4F0] px-2 -mx-2 rounded-lg transition-colors"
                    >
                      <div className="w-16 h-16 shrink-0 rounded-md overflow-hidden border border-[#DEDEDA]">
                        <ProductMedia flavour={p.flavour} image={p.image} alt={p.name} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-serif text-xl font-medium text-[#172824] truncate">
                          {p.name}
                        </p>
                        <p className="text-xs text-[#6E6D67] mt-0.5">
                          {p.variants.map((v) => v.weight).join(' · ')}
                        </p>
                      </div>
                      {firstActive && (
                        <div className="text-right shrink-0">
                          <p className="font-price text-sm font-semibold text-[#172824]">
                            From {formatINR(Math.min(...p.variants.map((v) => v.price)))}
                          </p>
                          <span className="inline-flex items-center gap-1 text-xs text-[#326D63] mt-0.5">
                            View <ArrowRight className="w-3 h-3" strokeWidth={1.7} />
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {faqMatches.length > 0 && (
            <div className="border-t border-[#DEDEDA] pt-4">
              <p className="text-xs tracking-[0.14em] uppercase text-[#6E6D67] mb-3">
                Helpful Answers
              </p>
              <div className="space-y-2.5">
                {faqMatches.map((f) => (
                  <button
                    key={f.q}
                    type="button"
                    onClick={() => navigate('support')}
                    className="block w-full text-left p-3 rounded-lg bg-[#F5F4F0] hover:bg-[#ECEAE3] transition-colors"
                  >
                    <p className="text-sm font-medium text-[#172824]">{f.q}</p>
                    <p className="text-xs text-[#6E6D67] mt-1 line-clamp-2">{f.a}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

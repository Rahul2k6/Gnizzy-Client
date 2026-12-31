import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/store/ProductCard';
import { formatINR } from '../utils/format';

type CategoryFilter = 'all' | 'chocolate' | 'vanilla' | 'combos';
type WeightFilter = 'all' | '450 g' | '1 kg';
type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'name_asc';

const CATEGORY_TABS: { key: CategoryFilter; label: string }[] = [
  { key: 'all', label: 'All Products' },
  { key: 'chocolate', label: 'Chocolate' },
  { key: 'vanilla', label: 'Vanilla' },
  { key: 'combos', label: 'Combos' },
];

const SORT_LABELS: Record<SortOption, string> = {
  featured: 'Featured',
  price_asc: 'Price: Low to High',
  price_desc: 'Price: High to Low',
  name_asc: 'Name: A to Z',
};

export const ShopPage: React.FC = () => {
  const { state, shopInitialCategory } = useStore();
  const [category, setCategory] = useState<CategoryFilter>(
    (shopInitialCategory as CategoryFilter) || 'all'
  );
  const [weight, setWeight] = useState<WeightFilter>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(6000);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [sortSheetOpen, setSortSheetOpen] = useState(false);

  useEffect(() => {
    setCategory((shopInitialCategory as CategoryFilter) || 'all');
  }, [shopInitialCategory]);

  const activeProducts = useMemo(
    () => state.products.filter((p) => p.active),
    [state.products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeProducts.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (q) {
        const hit =
          p.name.toLowerCase().includes(q) ||
          p.flavour.toLowerCase().includes(q) ||
          p.variants.some((v) => v.sku.toLowerCase().includes(q));
        if (!hit) return false;
      }

      const matchingVariants = p.variants.filter((v) => {
        if (!v.active) return false;
        if (weight !== 'all' && !v.weight.toLowerCase().includes(weight.toLowerCase())) {
          return false;
        }
        if (v.price > maxPrice) return false;
        if (inStockOnly && v.stock <= 0) return false;
        return true;
      });
      return matchingVariants.length > 0;
    });

    return [...list].sort((a, b) => {
      const aMin = Math.min(...a.variants.map((v) => v.price));
      const bMin = Math.min(...b.variants.map((v) => v.price));
      if (sortBy === 'price_asc') return aMin - bMin;
      if (sortBy === 'price_desc') return bMin - aMin;
      if (sortBy === 'name_asc') return a.name.localeCompare(b.name);
      return Number(b.featured) - Number(a.featured);
    });
  }, [activeProducts, category, weight, maxPrice, inStockOnly, searchQuery, sortBy]);

  const resetFilters = () => {
    setCategory('all');
    setWeight('all');
    setInStockOnly(false);
    setMaxPrice(6000);
    setSearchQuery('');
    setSortBy('featured');
  };

  const FilterControls = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-sans text-xs tracking-[0.14em] uppercase text-[#6E6D67] mb-3 font-medium">
          Category
        </h3>
        <div className="space-y-1.5">
          {CATEGORY_TABS.map((tab) => {
            const count =
              tab.key === 'all'
                ? activeProducts.length
                : activeProducts.filter((p) => p.category === tab.key).length;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setCategory(tab.key)}
                className={`w-full flex items-center justify-between py-2 px-3 rounded-lg text-sm transition-colors ${
                  category === tab.key
                    ? 'bg-[#20372F] text-[#FAFAFA] font-medium'
                    : 'text-[#292B29] hover:bg-[#ECEAE3]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-price text-xs opacity-75">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[#DEDEDA] pt-5">
        <h3 className="font-sans text-xs tracking-[0.14em] uppercase text-[#6E6D67] mb-3 font-medium">
          Pack Weight
        </h3>
        <div className="flex flex-wrap gap-2">
          {(['all', '450 g', '1 kg'] as WeightFilter[]).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWeight(w)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-price border transition-colors ${
                weight === w
                  ? 'bg-[#20372F] text-[#FAFAFA] border-[#20372F]'
                  : 'bg-[#FAFAFA] text-[#292B29] border-[#DEDEDA] hover:border-[#20372F]'
              }`}
            >
              {w === 'all' ? 'All sizes' : w}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-[#DEDEDA] pt-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-sans text-xs tracking-[0.14em] uppercase text-[#6E6D67] font-medium">
            Max Price
          </h3>
          <span className="font-price text-xs font-semibold text-[#172824]">
            {formatINR(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={1000}
          max={6000}
          step={250}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#20372F]"
        />
        <div className="flex justify-between text-[11px] font-price text-[#6E6D67] mt-1">
          <span>₹1,000</span>
          <span>₹6,000</span>
        </div>
      </div>

      <div className="border-t border-[#DEDEDA] pt-5">
        <label className="flex items-center gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="w-4 h-4 accent-[#20372F] rounded"
          />
          <span className="text-sm text-[#292B29]">In stock only</span>
        </label>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full py-2.5 text-xs tracking-[0.06em] uppercase text-[#326D63] border border-[#DEDEDA] rounded-full hover:border-[#20372F] transition-colors"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <div className="min-h-[75vh] bg-[#F5F4F0] pb-16">
      {/* Header banner with cinematic green-rock backdrop */}
      <section className="relative overflow-hidden border-b border-[#D5AF76]/25 bg-[#101C18] text-[#F5F4F0]">
        <img
          src="/src/assets/images/emerald_philosophy_rock_1798732472918.jpg"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55 select-none pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0C1713]/92 via-[#13231E]/78 to-[#0C1713]/45 pointer-events-none"
        />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
          <p className="text-[11px] tracking-[0.18em] uppercase text-[#D5AF76] font-medium">
            {category === 'combos' ? 'Dual Combo Collection' : 'Official Storefront'}
          </p>
          <h1 className="mt-2 font-serif text-[40px] sm:text-[50px] leading-tight font-medium text-[#FAFAFA]">
            {category === 'combos' ? 'GNIZZY Dual Combos' : 'Shop All Products'}
          </h1>
          <p className="mt-2 text-sm sm:text-[15px] text-[#F5F4F0]/78 max-w-xl">
            {category === 'combos'
              ? 'Pair Chocolate and Vanilla together. Every eligible Dual Combo includes one complimentary gym upper wear at ₹0.'
              : 'Explore our focused range of Chocolate, Vanilla, and Dual Combo plant protein formulations.'}
          </p>

          {/* Horizontally scrollable frosted category tabs */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setCategory(tab.key)}
                  className={`px-5 py-2 rounded-full text-xs sm:text-[13px] tracking-[0.04em] border whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#D5AF76] text-[#172824] border-[#D5AF76] font-semibold'
                      : 'glass-emerald-subtle text-[#F5F4F0] hover:border-[#D5AF76]/60'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Mobile filter/sort action bar */}
        <div className="flex lg:hidden items-center gap-3 mb-5">
          <button
            type="button"
            onClick={() => setFilterSheetOpen(true)}
            className="flex-1 h-11 inline-flex items-center justify-center gap-2 rounded-full border border-[#DEDEDA] bg-[#FAFAFA] text-sm text-[#172824] font-medium"
          >
            <SlidersHorizontal className="w-4 h-4" strokeWidth={1.6} />
            Filter
          </button>
          <button
            type="button"
            onClick={() => setSortSheetOpen(true)}
            className="flex-1 h-11 inline-flex items-center justify-center gap-2 rounded-full border border-[#DEDEDA] bg-[#FAFAFA] text-sm text-[#172824] font-medium"
          >
            <ArrowUpDown className="w-4 h-4" strokeWidth={1.6} />
            Sort
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Desktop Left Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-28 bg-[#FAFAFA] border border-[#DEDEDA] rounded-lg p-6">
              <FilterControls />
            </div>
          </aside>

          {/* Main Grid Column */}
          <div className="lg:col-span-9">
            {/* Search & sort toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div className="relative flex-1 max-w-sm">
                <Search
                  className="w-4 h-4 text-[#6E6D67] absolute left-4 top-1/2 -translate-y-1/2"
                  strokeWidth={1.6}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by flavour or SKU..."
                  className="w-full h-11 pl-10 pr-4 rounded-full bg-[#FAFAFA] border border-[#DEDEDA] text-sm text-[#292B29] placeholder:text-[#A6A5A0] focus:outline-none focus:border-[#20372F]"
                />
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <p className="text-xs text-[#6E6D67] font-price">
                  {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'}
                </p>
                <div className="hidden lg:flex items-center gap-2">
                  <label htmlFor="desktop-sort" className="text-xs text-[#6E6D67]">
                    Sort by
                  </label>
                  <select
                    id="desktop-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="h-10 px-4 rounded-full bg-[#FAFAFA] border border-[#DEDEDA] text-xs text-[#172824] focus:outline-none focus:border-[#20372F]"
                  >
                    {Object.entries(SORT_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-12 text-center">
                <p className="font-serif text-2xl text-[#172824]">No matching products found.</p>
                <p className="mt-2 text-sm text-[#6E6D67]">
                  Try clearing your active filters or expanding your price range.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 h-10 px-6 rounded-full bg-[#20372F] text-[#FAFAFA] text-xs tracking-[0.04em] font-medium"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    defaultWeightFilter={weight}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet */}
      {filterSheetOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#172824]/55 flex items-end"
          onClick={() => setFilterSheetOpen(false)}
        >
          <div
            className="w-full max-h-[82vh] bg-[#FAFAFA] rounded-t-2xl overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#DEDEDA]">
              <h2 className="font-serif text-2xl font-medium text-[#172824]">Filters</h2>
              <button
                type="button"
                onClick={() => setFilterSheetOpen(false)}
                aria-label="Close filters"
                className="p-1.5"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>
            <FilterControls />
            <button
              type="button"
              onClick={() => setFilterSheetOpen(false)}
              className="mt-6 w-full h-12 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium"
            >
              Show {filteredProducts.length} Product{filteredProducts.length === 1 ? '' : 's'}
            </button>
          </div>
        </div>
      )}

      {/* Mobile Sort Bottom Sheet */}
      {sortSheetOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#172824]/55 flex items-end"
          onClick={() => setSortSheetOpen(false)}
        >
          <div
            className="w-full bg-[#FAFAFA] rounded-t-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-3 border-b border-[#DEDEDA]">
              <h2 className="font-serif text-2xl font-medium text-[#172824]">Sort By</h2>
              <button
                type="button"
                onClick={() => setSortSheetOpen(false)}
                aria-label="Close sort"
                className="p-1.5"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>
            <div className="space-y-1">
              {(Object.keys(SORT_LABELS) as SortOption[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setSortBy(opt);
                    setSortSheetOpen(false);
                  }}
                  className={`w-full text-left py-3 px-4 rounded-lg text-sm ${
                    sortBy === opt
                      ? 'bg-[#20372F] text-[#FAFAFA] font-medium'
                      : 'text-[#292B29] hover:bg-[#ECEAE3]'
                  }`}
                >
                  {SORT_LABELS[opt]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

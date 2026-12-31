import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Gift,
  Heart,
  Leaf,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { ApparelSize } from '../types/store';
import { discountPercent, formatINR, formatShortDate } from '../utils/format';
import { ApparelMedia, ProductMedia } from '../components/common/ProductMedia';
import { ProductCard } from '../components/store/ProductCard';

type PdpTab = 'overview' | 'nutrition' | 'usage' | 'reviews' | 'shipping';

const TABS: { key: PdpTab; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'nutrition', label: 'Ingredients & Nutrition' },
  { key: 'usage', label: 'How to Use' },
  { key: 'reviews', label: 'Reviews' },
  { key: 'shipping', label: 'Shipping & Returns' },
];

export const ProductDetailPage: React.FC = () => {
  const {
    state,
    productSlug,
    navigate,
    addToCart,
    toggleWishlistItem,
    wishlistIds,
    submitReview,
  } = useStore();

  const activeProducts = useMemo(() => state.products.filter((p) => p.active), [state.products]);
  const product = useMemo(
    () => activeProducts.find((p) => p.slug === productSlug) || activeProducts[0],
    [activeProducts, productSlug]
  );

  const [selectedVariantId, setSelectedVariantId] = useState(
    product?.variants.find((v) => v.active)?.id || ''
  );
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<PdpTab>('overview');
  const [mobileOpenTab, setMobileOpenTab] = useState<PdpTab | null>('overview');
  const [selectedSize, setSelectedSize] = useState<ApparelSize>(() => {
    const upper = state.apparel.upper_wear;
    return upper.availableSizes.find((s) => (upper.sizes[s] || 0) > 0) || 'L';
  });

  // Review form state
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revBody, setRevBody] = useState('');
  const [revSent, setRevSent] = useState(false);

  useEffect(() => {
    if (!product) return;
    const firstActive = product.variants.find((v) => v.active) || product.variants[0];
    setSelectedVariantId(firstActive?.id || '');
    setQuantity(1);
    setRevSent(false);
  }, [product?.id]);

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-20 text-center">
        <p className="font-serif text-3xl text-[#172824]">Product not found.</p>
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="mt-5 h-11 px-7 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  const activeVariants = product.variants.filter((v) => v.active);
  const selectedVariant =
    activeVariants.find((v) => v.id === selectedVariantId) || activeVariants[0];
  const isSaved = wishlistIds.includes(product.id);
  const offPct = selectedVariant
    ? discountPercent(selectedVariant.price, selectedVariant.compareAtPrice)
    : 0;
  const inStock = (selectedVariant?.stock || 0) > 0;
  const upperWear = state.apparel.upper_wear;
  const comboRewardActive =
    product.isCombo && state.settings.dualComboEnabled && upperWear.enabled;
  const productReviews = state.reviews.filter(
    (r) => r.productId === product.id && r.status === 'Approved'
  );
  const otherProducts = activeProducts.filter((p) => p.id !== product.id);

  const handleAddToCart = () => {
    if (!selectedVariant || !inStock) return;
    addToCart(
      product.id,
      selectedVariant.id,
      quantity,
      comboRewardActive ? selectedSize : undefined
    );
  };

  const handleBuyNow = () => {
    if (!selectedVariant || !inStock) return;
    addToCart(
      product.id,
      selectedVariant.id,
      quantity,
      comboRewardActive ? selectedSize : undefined
    );
    navigate('checkout');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revTitle.trim() || !revBody.trim()) return;
    submitReview({
      productId: product.id,
      rating: revRating,
      title: revTitle,
      body: revBody,
    });
    setRevTitle('');
    setRevBody('');
    setRevSent(true);
  };

  const renderTabBody = (tab: PdpTab) => {
    switch (tab) {
      case 'overview':
        return (
          <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-[#4F504B]">
            <p>{product.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {product.verifiedHighlights.map((h) => (
                <div
                  key={h}
                  className="flex items-center gap-2.5 p-3 rounded-lg bg-[#F5F4F0] border border-[#DEDEDA] text-sm text-[#172824]"
                >
                  <ShieldCheck className="w-4 h-4 text-[#326D63] shrink-0" strokeWidth={1.6} />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          </div>
        );
      case 'nutrition':
        return (
          <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-[#4F504B]">
            <div className="p-4 rounded-lg bg-[#F5F4F0] border border-[#DEDEDA]">
              <h4 className="font-serif text-xl text-[#172824] mb-1">Ingredients</h4>
              <p>{product.ingredientsNote}</p>
            </div>
            <div className="p-4 rounded-lg bg-[#F5F4F0] border border-[#DEDEDA]">
              <h4 className="font-serif text-xl text-[#172824] mb-1">Nutrition Information</h4>
              <p>{product.nutritionNote}</p>
            </div>
          </div>
        );
      case 'usage':
        return (
          <ol className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-[#4F504B] list-decimal pl-5">
            {product.howToUse.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        );
      case 'reviews':
        return (
          <div className="space-y-6">
            {productReviews.length === 0 ? (
              <div className="p-6 rounded-lg bg-[#F5F4F0] border border-[#DEDEDA] text-center">
                <p className="font-serif text-2xl text-[#172824]">No reviews yet.</p>
                <p className="mt-1.5 text-sm text-[#5B5C57]">
                  Submit a demonstration review below — it enters Admin Moderation before appearing
                  publicly.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {productReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-lg bg-[#F5F4F0] border border-[#DEDEDA]"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6E6D67]">
                      <span className="font-price text-[#8E6F3F]">
                        {'★'.repeat(rev.rating)}
                        {'☆'.repeat(Math.max(0, 5 - rev.rating))}
                      </span>
                      <span>{formatShortDate(rev.createdAt)}</span>
                    </div>
                    <h4 className="mt-1 font-serif text-xl text-[#172824]">{rev.title}</h4>
                    <p className="mt-1 text-sm text-[#4F504B]">{rev.body}</p>
                    {rev.adminReply && (
                      <div className="mt-2.5 p-3 rounded-lg bg-[#FAFAFA] border-l-2 border-[#D5AF76] text-xs text-[#4F504B]">
                        <span className="font-semibold text-[#172824]">GNIZZY Reply: </span>
                        {rev.adminReply}
                      </div>
                    )}
                    <p className="mt-2 text-xs text-[#6E6D67]">
                      {rev.customerName}
                      {rev.verifiedPurchase ? ' · Verified Purchase' : ''}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={handleSubmitReview}
              className="p-5 rounded-lg bg-[#FAFAFA] border border-[#DEDEDA] space-y-4"
            >
              <h4 className="font-serif text-2xl text-[#172824]">Write a Review (Demo)</h4>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#6E6D67] mr-1">Rating:</span>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRevRating(n)}
                    className={`w-8 h-8 rounded-full text-sm border transition-colors ${
                      n <= revRating
                        ? 'bg-[#20372F] text-[#D5AF76] border-[#20372F]'
                        : 'border-[#DEDEDA] text-[#6E6D67]'
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="Review headline"
                className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm focus:outline-none focus:border-[#20372F]"
              />
              <textarea
                rows={3}
                required
                value={revBody}
                onChange={(e) => setRevBody(e.target.value)}
                placeholder="Share your honest experience..."
                className="w-full p-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm focus:outline-none focus:border-[#20372F]"
              />
              <div className="flex items-center gap-4">
                <button
                  type="submit"
                  className="h-10 px-6 rounded-full bg-[#20372F] text-[#FAFAFA] text-xs font-medium tracking-[0.04em]"
                >
                  Submit for Moderation
                </button>
                {revSent && (
                  <span className="text-xs text-[#326D63]">
                    Sent to Admin Portal → Reviews for approval.
                  </span>
                )}
              </div>
            </form>
          </div>
        );
      case 'shipping':
        return (
          <div className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-[#4F504B]">
            <p>
              Orders above{' '}
              <span className="font-price font-medium text-[#172824]">
                {formatINR(state.settings.freeShippingThreshold)}
              </span>{' '}
              qualify for complimentary standard shipping. Below that threshold, a flat fee of{' '}
              <span className="font-price font-medium text-[#172824]">
                {formatINR(state.settings.standardShippingFee)}
              </span>{' '}
              applies.
            </p>
            <p>
              Cash on Delivery is currently{' '}
              <strong className="font-medium text-[#172824]">
                {state.settings.codEnabled ? 'enabled' : 'disabled'}
              </strong>{' '}
              in store settings. Note that COD orders do not count toward the 10th-customer reward
              until payment is confirmed.
            </p>
            <p>
              Unopened jars may be requested for return within the standard store policy window.
              This prototype simulates order tracking, cancellations, and refunds locally.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="bg-[#F5F4F0] pb-24 md:pb-16">
      {/* Breadcrumb */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#6E6D67]">
          <button type="button" onClick={() => navigate('home')} className="hover:text-[#172824]">
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          <button type="button" onClick={() => navigate('shop')} className="hover:text-[#172824]">
            Shop
          </button>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span className="text-[#172824] truncate">{product.shortName}</span>
        </nav>
      </div>

      {/* Main split layout */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-4">
            <div className="aspect-[4/3.9] w-full rounded-2xl overflow-hidden border border-[#DEDEDA] shadow-[0_24px_56px_rgba(23,40,36,0.12)]">
              <ProductMedia
                flavour={product.flavour}
                weight={selectedVariant?.weight}
                image={selectedVariant?.image || product.image}
                alt={product.name}
                showSizeTag
              />
            </div>

            {comboRewardActive && (
              <div className="flex items-center gap-4 p-4 rounded-2xl glass-emerald text-[#F5F4F0]">
                <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-[#D5AF76]/30">
                  <ApparelMedia
                    type="upper_wear"
                    image={upperWear.image}
                    alt={upperWear.name}
                    darkBackdrop
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] tracking-[0.12em] uppercase text-[#D5AF76] flex items-center gap-1.5">
                    <Gift className="w-3.5 h-3.5" strokeWidth={1.6} />
                    Complimentary with Dual Combo
                  </p>
                  <p className="font-serif text-xl text-[#FAFAFA] leading-tight mt-0.5">
                    {upperWear.name}
                  </p>
                  <p className="text-xs text-[#F5F4F0]/70 mt-0.5">
                    Automatically added at ₹0 · 1 per combo unit
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Contiguous purchase module */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-[11px] tracking-[0.16em] uppercase text-[#326D63] font-medium">
                {product.isCombo ? 'Dual Combo Pack' : 'GNIZZY Plant Protein'}
              </p>
              <h1 className="mt-1.5 font-serif text-[34px] sm:text-[42px] leading-[1.08] font-medium text-[#172824]">
                {product.name}
              </h1>
              <p className="mt-2 text-xs text-[#6E6D67] font-price">
                SKU: {selectedVariant?.sku}
                {selectedVariant?.comboPairingLabel
                  ? ` · ${selectedVariant.comboPairingLabel}`
                  : ''}
              </p>
            </div>

            {selectedVariant && (
              <div className="flex items-baseline gap-3 pb-4 border-b border-[#DEDEDA]">
                <span className="font-price text-[28px] font-semibold text-[#172824]">
                  {formatINR(selectedVariant.price)}
                </span>
                {selectedVariant.compareAtPrice > selectedVariant.price && (
                  <span className="font-price text-sm text-[#A6A5A0] line-through">
                    {formatINR(selectedVariant.compareAtPrice)}
                  </span>
                )}
                {offPct > 0 && (
                  <span className="text-xs font-medium text-[#326D63]">{offPct}% off</span>
                )}
                <span className="text-xs text-[#6E6D67] ml-auto">Demo pricing</span>
              </div>
            )}

            {/* Flavour switcher (jumps smoothly across GNIZZY product families) */}
            <div className="space-y-2.5">
              <p className="text-xs tracking-[0.12em] uppercase text-[#6E6D67]">Flavour</p>
              <div className="flex flex-wrap gap-2">
                {activeProducts.map((item) => {
                  const active = item.id === product.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate('product', { productSlug: item.slug })}
                      className={`px-4 py-2 rounded-full border text-sm transition-colors ${
                        active
                          ? 'bg-[#20372F] text-[#FAFAFA] border-[#20372F]'
                          : 'bg-[#FAFAFA] text-[#172824] border-[#DEDEDA] hover:border-[#20372F]'
                      }`}
                    >
                      {item.flavour === 'chocolate'
                        ? 'Chocolate'
                        : item.flavour === 'vanilla'
                        ? 'Vanilla'
                        : 'Dual Combo'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Weight selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs tracking-[0.12em] uppercase text-[#6E6D67]">Weight</p>
                <p className={`text-xs font-medium ${inStock ? 'text-[#326D63]' : 'text-[#8C3636]'}`}>
                  {inStock
                    ? `${selectedVariant.stock} unit(s) in stock`
                    : 'Out of stock'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {activeVariants.map((v) => {
                  const active = v.id === selectedVariant?.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariantId(v.id);
                        setQuantity(1);
                      }}
                      className={`px-5 py-2.5 rounded-full border text-sm font-price transition-colors ${
                        active
                          ? 'bg-[#20372F] text-[#FAFAFA] border-[#20372F]'
                          : 'bg-[#FAFAFA] text-[#172824] border-[#DEDEDA] hover:border-[#20372F]'
                      }`}
                    >
                      {v.weight}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Complimentary Upper Wear Size Selector for Dual Combo */}
            {comboRewardActive && (
              <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#D5AF76]/55 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs tracking-[0.1em] uppercase text-[#8E6F3F] font-medium">
                    Select Complimentary Upper Wear Size (₹0)
                  </p>
                  <span className="font-price text-xs text-[#6E6D67]">
                    {upperWear.sizes[selectedSize] || 0} left
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {upperWear.availableSizes.map((sz) => {
                    const count = upperWear.sizes[sz] || 0;
                    const disabled = count < quantity;
                    const active = selectedSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        disabled={disabled}
                        onClick={() => setSelectedSize(sz)}
                        className={`min-w-[48px] h-10 px-3 rounded-full border text-xs font-price font-medium transition-colors ${
                          active
                            ? 'bg-[#172824] text-[#D5AF76] border-[#172824]'
                            : disabled
                            ? 'bg-[#ECEAE3] text-[#A6A5A0] border-[#DEDEDA] line-through cursor-not-allowed'
                            : 'bg-[#F5F4F0] text-[#172824] border-[#DEDEDA] hover:border-[#20372F]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity + Primary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center h-12 rounded-full border border-[#DEDEDA] bg-[#FAFAFA]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-full flex items-center justify-center text-[#172824]"
                >
                  <Minus className="w-4 h-4" strokeWidth={1.6} />
                </button>
                <span className="w-8 text-center font-price text-sm font-medium">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(selectedVariant?.stock || 1, q + 1))
                  }
                  aria-label="Increase quantity"
                  className="w-11 h-full flex items-center justify-center text-[#172824]"
                >
                  <Plus className="w-4 h-4" strokeWidth={1.6} />
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock}
                onClick={handleAddToCart}
                className="flex-1 min-w-[170px] h-12 px-7 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium tracking-[0.04em] inline-flex items-center justify-center gap-2 hover:bg-[#172824] disabled:bg-[#DEDEDA] disabled:text-[#6E6D67] transition-colors"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={1.6} />
                {inStock ? 'Add to Cart' : 'Out of Stock'}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlistItem(product.id)}
                aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
                className="w-12 h-12 rounded-full border border-[#DEDEDA] bg-[#FAFAFA] flex items-center justify-center text-[#20372F] hover:border-[#20372F] transition-colors"
              >
                <Heart
                  className="w-[18px] h-[18px]"
                  strokeWidth={1.6}
                  fill={isSaved ? '#20372F' : 'none'}
                />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={handleBuyNow}
              className="w-full h-12 rounded-full border border-[#20372F] text-[#172824] text-sm font-medium tracking-[0.04em] hover:bg-[#20372F]/6 disabled:opacity-50 transition-colors"
            >
              Buy Now
            </button>

            {/* Grounded quick icons row */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#DEDEDA] text-center">
              <div className="space-y-1">
                <Leaf className="w-4 h-4 text-[#326D63] mx-auto" strokeWidth={1.6} />
                <p className="text-[11px] text-[#5B5C57]">100% Plant-Based</p>
              </div>
              <div className="space-y-1">
                <ShieldCheck className="w-4 h-4 text-[#326D63] mx-auto" strokeWidth={1.6} />
                <p className="text-[11px] text-[#5B5C57]">No Added Sugar</p>
              </div>
              <div className="space-y-1">
                <Truck className="w-4 h-4 text-[#326D63] mx-auto" strokeWidth={1.6} />
                <p className="text-[11px] text-[#5B5C57]">
                  Free Ship {formatINR(state.settings.freeShippingThreshold)}+
                </p>
              </div>
            </div>

            {/* Desktop Tabs */}
            <div className="hidden md:block pt-6">
              <div className="flex items-center gap-5 border-b border-[#DEDEDA] overflow-x-auto no-scrollbar">
                {TABS.map((t) => {
                  const active = activeTab === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setActiveTab(t.key)}
                      className={`pb-3 text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                        active
                          ? 'border-[#20372F] text-[#172824] font-medium'
                          : 'border-transparent text-[#6E6D67] hover:text-[#172824]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
              <div className="pt-5">{renderTabBody(activeTab)}</div>
            </div>

            {/* Mobile Expandable Sections */}
            <div className="md:hidden divide-y divide-[#DEDEDA] border-y border-[#DEDEDA]">
              {TABS.map((t) => {
                const open = mobileOpenTab === t.key;
                return (
                  <div key={t.key}>
                    <button
                      type="button"
                      onClick={() => setMobileOpenTab(open ? null : t.key)}
                      className="w-full py-4 flex items-center justify-between text-left text-sm font-medium text-[#172824]"
                    >
                      <span>{t.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`}
                        strokeWidth={1.6}
                      />
                    </button>
                    {open && <div className="pb-5">{renderTabBody(t.key)}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Related products */}
      {otherProducts.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 border-t border-[#DEDEDA]">
          <h2 className="font-serif text-3xl font-medium text-[#172824] mb-6">
            Also in the GNIZZY Range
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {otherProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky mobile Add to Cart bar (sits just above compact bottom nav) */}
      <div className="fixed bottom-14 inset-x-0 z-30 md:hidden bg-[#FAFAFA] border-t border-[#DEDEDA] px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-6px_16px_rgba(23,40,36,0.08)]">
        <div className="min-w-0">
          <p className="text-[11px] text-[#6E6D67] truncate">{selectedVariant?.weight}</p>
          <p className="font-price text-base font-semibold text-[#172824]">
            {selectedVariant ? formatINR(selectedVariant.price) : ''}
          </p>
        </div>
        <button
          type="button"
          disabled={!inStock}
          onClick={handleAddToCart}
          className="h-10 px-6 rounded-full bg-[#20372F] text-[#FAFAFA] text-xs font-medium tracking-[0.04em] whitespace-nowrap disabled:bg-[#DEDEDA] disabled:text-[#6E6D67]"
        >
          {inStock ? 'Add to Cart' : 'Out of Stock'}
        </button>
      </div>
    </div>
  );
};

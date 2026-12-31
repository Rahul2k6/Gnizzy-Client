import React, { useState } from 'react';
import {
  ArrowLeft,
  Gift,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { findProductAndVariant } from '../services/mockBackend';
import { formatINR } from '../utils/format';
import { ApparelMedia, ProductMedia } from '../components/common/ProductMedia';

export const CartPage: React.FC = () => {
  const {
    state,
    cartRewards,
    cartTotals,
    navigate,
    setCartQty,
    setCartRewardSize,
    applyCoupon,
    removeCoupon,
  } = useStore();
  const [couponInput, setCouponInput] = useState('');

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (applyCoupon(couponInput)) {
      setCouponInput('');
    }
  };

  if (state.cart.length === 0) {
    return (
      <div className="min-h-[68vh] bg-[#F5F4F0] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-10 text-center">
          <div className="w-14 h-14 rounded-full border border-[#DEDEDA] flex items-center justify-center mx-auto mb-5 text-[#20372F]">
            <ShoppingBag className="w-6 h-6" strokeWidth={1.5} />
          </div>
          <h1 className="font-serif text-3xl font-medium text-[#172824]">Your bag is empty</h1>
          <p className="mt-2 text-sm text-[#5B5C57] leading-relaxed">
            Explore our Chocolate, Vanilla, and Dual Combo plant proteins to get started.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="h-11 px-7 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium hover:bg-[#172824] transition-colors"
            >
              Shop Products
            </button>
            <button
              type="button"
              onClick={() => navigate('combos')}
              className="h-11 px-7 rounded-full border border-[#20372F] text-[#172824] text-sm font-medium"
            >
              Explore Dual Combo
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] bg-[#F5F4F0] py-10 sm:py-14 pb-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-baseline justify-between gap-4 mb-8">
          <h1 className="font-serif text-[36px] sm:text-[44px] leading-tight font-medium text-[#172824]">
            Your Cart{' '}
            <span className="font-sans text-lg font-normal text-[#6E6D67]">
              ({cartTotals.itemCount} {cartTotals.itemCount === 1 ? 'item' : 'items'})
            </span>
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Line items & linked free rewards */}
          <div className="lg:col-span-8 space-y-4">
            {state.cart.map((item) => {
              const found = findProductAndVariant(state, item.variantId);
              if (!found) return null;
              const { product, variant } = found;
              const lineTotal = variant.price * item.quantity;

              return (
                <article
                  key={item.id}
                  className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center"
                >
                  <button
                    type="button"
                    onClick={() => navigate('product', { productSlug: product.slug })}
                    className="w-24 h-24 rounded-lg overflow-hidden border border-[#DEDEDA] shrink-0"
                  >
                    <ProductMedia
                      flavour={product.flavour}
                      weight={variant.weight}
                      image={variant.image || product.image}
                      alt={product.name}
                    />
                  </button>

                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] tracking-[0.1em] uppercase text-[#6E6D67]">
                      {product.isCombo ? 'Dual Combo' : product.flavour} · SKU: {variant.sku}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('product', { productSlug: product.slug })}
                      className="text-left"
                    >
                      <h2 className="font-serif text-2xl font-medium text-[#172824] leading-tight">
                        {product.shortName}
                      </h2>
                    </button>
                    <p className="text-xs text-[#5B5C57] mt-0.5">Pack: {variant.weight}</p>

                    <div className="mt-3 flex flex-wrap items-center gap-4">
                      <div className="inline-flex items-center h-9 rounded-full border border-[#DEDEDA] bg-[#F5F4F0]">
                        <button
                          type="button"
                          onClick={() => setCartQty(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-9 h-full flex items-center justify-center text-[#172824]"
                        >
                          <Minus className="w-3.5 h-3.5" strokeWidth={1.6} />
                        </button>
                        <span className="w-7 text-center font-price text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setCartQty(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-9 h-full flex items-center justify-center text-[#172824]"
                        >
                          <Plus className="w-3.5 h-3.5" strokeWidth={1.6} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setCartQty(item.id, 0)}
                        className="inline-flex items-center gap-1.5 text-xs text-[#6E6D67] hover:text-[#8C3636] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="sm:text-right shrink-0 flex sm:flex-col items-baseline sm:items-end gap-2">
                    <span className="font-price text-lg font-semibold text-[#172824]">
                      {formatINR(lineTotal)}
                    </span>
                    {variant.compareAtPrice > variant.price && (
                      <span className="font-price text-xs text-[#A6A5A0] line-through">
                        {formatINR(variant.compareAtPrice * item.quantity)}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}

            {/* Automatically synced complimentary Dual Combo rewards */}
            {cartRewards.length > 0 && (
              <div className="space-y-3 pt-2">
                {cartRewards.map((r) => (
                  <article
                    key={r.key}
                    className="glass-emerald text-[#F5F4F0] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center"
                  >
                    <div className="w-20 h-20 rounded-lg overflow-hidden border border-[#D5AF76]/30 shrink-0">
                      <ApparelMedia
                        type="upper_wear"
                        image={state.apparel.upper_wear.image}
                        alt={r.name}
                        darkBackdrop
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.12em] uppercase text-[#D5AF76] font-medium">
                        <Gift className="w-3.5 h-3.5" strokeWidth={1.6} />
                        {r.label}
                      </p>
                      <h3 className="font-serif text-2xl font-medium text-[#FAFAFA] mt-0.5">
                        {r.name}
                      </h3>
                      <p className="text-xs text-[#F5F4F0]/68 mt-0.5">
                        Qty: {r.quantity} · Linked automatically to {r.sourceProductName}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="text-xs text-[#F5F4F0]/75 mr-1">Size:</span>
                        {state.apparel.upper_wear.availableSizes.map((sz) => {
                          const avail = state.apparel.upper_wear.sizes[sz] || 0;
                          const disabled = avail < r.quantity;
                          const active = r.selectedSize === sz;
                          return (
                            <button
                              key={sz}
                              type="button"
                              disabled={disabled}
                              onClick={() => setCartRewardSize(r.sourceCartItemId, sz)}
                              className={`min-w-[38px] h-8 px-2.5 rounded-full text-xs font-price border transition-colors ${
                                active
                                  ? 'bg-[#D5AF76] text-[#172824] border-[#D5AF76] font-semibold'
                                  : disabled
                                  ? 'border-white/15 text-white/30 line-through cursor-not-allowed'
                                  : 'border-white/25 text-[#F5F4F0] hover:border-[#D5AF76]'
                              }`}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </div>
                      {!r.inStock && (
                        <p className="mt-2 text-xs text-[#F2A6A6]">
                          Insufficient stock in size {r.selectedSize}. Please choose another size.
                        </p>
                      )}
                    </div>

                    <div className="sm:text-right shrink-0">
                      <span className="font-price text-xl font-semibold text-[#D5AF76]">₹0</span>
                      <p className="text-[11px] text-[#F5F4F0]/60">Complimentary</p>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate('shop')}
              className="inline-flex items-center gap-2 text-sm text-[#20372F] hover:text-[#326D63] pt-2 font-medium"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
              Continue Shopping
            </button>
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-5">
            <h2 className="font-serif text-2xl font-medium text-[#172824] border-b border-[#DEDEDA] pb-3">
              Order Summary
            </h2>

            {/* Coupon input */}
            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="text-xs tracking-[0.1em] uppercase text-[#6E6D67] flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" strokeWidth={1.6} />
                Promo Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Try GNIZZY10"
                  className="flex-1 h-10 px-3.5 rounded-full bg-[#F5F4F0] border border-[#DEDEDA] text-xs font-price tracking-[0.04em] focus:outline-none focus:border-[#20372F]"
                />
                <button
                  type="submit"
                  className="h-10 px-4 rounded-full border border-[#20372F] text-xs font-medium text-[#172824] hover:bg-[#20372F] hover:text-[#FAFAFA] transition-colors"
                >
                  Apply
                </button>
              </div>
              {cartTotals.appliedCoupon && (
                <div className="flex items-center justify-between text-xs text-[#326D63] bg-[#326D63]/8 px-3 py-1.5 rounded-lg">
                  <span>
                    Applied: <strong>{cartTotals.appliedCoupon.code}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="underline hover:text-[#172824]"
                  >
                    Remove
                  </button>
                </div>
              )}
              {cartTotals.couponError && (
                <p className="text-xs text-[#8C3636]">{cartTotals.couponError}</p>
              )}
              <p className="text-[11px] text-[#6E6D67]">
                Demo codes: <span className="font-price">GNIZZY10</span> ·{' '}
                <span className="font-price">WELCOME200</span>
              </p>
            </form>

            <div className="space-y-2.5 text-sm border-t border-[#DEDEDA] pt-4">
              <div className="flex justify-between">
                <span className="text-[#5B5C57]">Subtotal</span>
                <span className="font-price font-medium text-[#172824]">
                  {formatINR(cartTotals.subtotal)}
                </span>
              </div>
              {cartTotals.comboRewardCount > 0 && (
                <div className="flex justify-between text-[#8E6F3F]">
                  <span>Gym Upper Wear × {cartTotals.comboRewardCount}</span>
                  <span className="font-price font-medium">₹0</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#5B5C57]">Shipping</span>
                <span className="font-price font-medium text-[#172824]">
                  {cartTotals.shippingCost === 0 ? 'Free' : formatINR(cartTotals.shippingCost)}
                </span>
              </div>
              {cartTotals.discountAmount > 0 && (
                <div className="flex justify-between text-[#326D63]">
                  <span>Discount</span>
                  <span className="font-price font-medium">
                    -{formatINR(cartTotals.discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-baseline border-t border-[#DEDEDA] pt-3 mt-3">
                <span className="font-medium text-[#172824]">Total</span>
                <span className="font-price text-xl font-semibold text-[#172824]">
                  {formatINR(cartTotals.total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('checkout')}
              className="w-full h-12 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium tracking-[0.04em] hover:bg-[#172824] transition-colors"
            >
              Proceed to Checkout
            </button>

            <p className="text-[11px] text-[#6E6D67] leading-relaxed text-center">
              Demonstration checkout. No real payment is charged. Free shipping threshold:{' '}
              {formatINR(state.settings.freeShippingThreshold)}.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
};

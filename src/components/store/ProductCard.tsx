import React, { useMemo, useState } from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import type { Product } from '../../types/store';
import { discountPercent, formatINR } from '../../utils/format';
import { ProductMedia } from '../common/ProductMedia';

interface ProductCardProps {
  product: Product;
  defaultWeightFilter?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, defaultWeightFilter }) => {
  const { navigate, addToCart, toggleWishlistItem, wishlistIds, state } = useStore();
  const activeVariants = useMemo(
    () => product.variants.filter((v) => v.active),
    [product.variants]
  );

  const initialVariant = useMemo(() => {
    if (defaultWeightFilter && defaultWeightFilter !== 'all') {
      const matched = activeVariants.find((v) =>
        v.weight.toLowerCase().includes(defaultWeightFilter.toLowerCase())
      );
      if (matched) return matched;
    }
    return activeVariants[0] || product.variants[0];
  }, [activeVariants, defaultWeightFilter, product.variants]);

  const [selectedVariantId, setSelectedVariantId] = useState(initialVariant?.id || '');
  const selectedVariant =
    activeVariants.find((v) => v.id === selectedVariantId) || initialVariant;

  if (!selectedVariant) return null;

  const isSaved = wishlistIds.includes(product.id);
  const offPct = discountPercent(selectedVariant.price, selectedVariant.compareAtPrice);
  const inStock = selectedVariant.stock > 0;
  const comboRewardActive =
    product.isCombo && state.settings.dualComboEnabled && state.apparel.upper_wear.enabled;

  return (
    <article className="group flex flex-col h-full bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl overflow-hidden shadow-[0_6px_24px_rgba(23,40,36,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_48px_rgba(23,40,36,0.14)] hover:border-[#D5AF76]/50">
      {/* Cinematic natural travertine rock stage */}
      <div className="relative aspect-[4/3.8] w-full overflow-hidden">
        <button
          type="button"
          onClick={() => navigate('product', { productSlug: product.slug })}
          className="block w-full h-full focus:outline-none"
          aria-label={`View ${product.name}`}
        >
          <ProductMedia
            flavour={product.flavour}
            weight={selectedVariant.weight}
            image={selectedVariant.image || product.image}
            alt={`${product.name} ${selectedVariant.weight}`}
          />
        </button>

        {/* Frosted ivory glass wishlist button */}
        <button
          type="button"
          onClick={() => toggleWishlistItem(product.id)}
          aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full glass-ivory flex items-center justify-center text-[#172824] hover:scale-105 transition-transform"
        >
          <Heart
            className="w-4 h-4"
            strokeWidth={1.6}
            fill={isSaved ? '#20372F' : 'none'}
          />
        </button>
      </div>

      {/* Product info body */}
      <div className="flex flex-col flex-1 p-5">
        <p className="text-[11px] tracking-[0.14em] uppercase text-[#6E6D67]">
          {product.isCombo ? 'Dual Combo' : `${product.flavour} · Plant Protein`}
        </p>

        <button
          type="button"
          onClick={() => navigate('product', { productSlug: product.slug })}
          className="mt-1 text-left focus:outline-none"
        >
          <h3 className="font-serif text-[24px] leading-tight font-medium text-[#172824] group-hover:text-[#326D63] transition-colors">
            {product.shortName}
          </h3>
        </button>

        <div className="mt-2.5 flex items-baseline gap-2.5 flex-wrap">
          <span className="font-price text-[18px] font-semibold text-[#172824]">
            {formatINR(selectedVariant.price)}
          </span>
          {selectedVariant.compareAtPrice > selectedVariant.price && (
            <span className="font-price text-xs text-[#A6A5A0] line-through">
              {formatINR(selectedVariant.compareAtPrice)}
            </span>
          )}
          {offPct > 0 && (
            <span className="text-[11px] font-medium text-[#326D63]">{offPct}% off</span>
          )}
        </div>

        {/* Dynamic pack weight selector */}
        <div className="mt-3.5 flex items-center gap-2 flex-wrap">
          {activeVariants.map((variant) => {
            const active = variant.id === selectedVariant.id;
            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => setSelectedVariantId(variant.id)}
                className={`px-3.5 py-1.5 text-xs font-price rounded-full border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#20372F] text-[#FAFAFA] border-[#20372F]'
                    : 'bg-[#F5F4F0] text-[#292B29] border-[#DEDEDA] hover:border-[#20372F]'
                }`}
              >
                {variant.weight}
              </button>
            );
          })}
        </div>

        <div className="mt-3 text-xs text-[#6E6D67] space-y-1">
          <p className={inStock ? 'text-[#326D63]' : 'text-[#8C3636]'}>
            {inStock
              ? selectedVariant.stock <= selectedVariant.lowStockThreshold
                ? `Only ${selectedVariant.stock} left in stock`
                : 'In stock'
              : 'Currently out of stock'}
          </p>
          {comboRewardActive && (
            <p className="text-[#8E6F3F] font-medium">
              Includes complimentary gym upper wear (₹0)
            </p>
          )}
        </div>

        <div className="mt-auto pt-4 flex items-center gap-2">
          <button
            type="button"
            disabled={!inStock}
            onClick={() => addToCart(product.id, selectedVariant.id, 1)}
            className="flex-1 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-[#20372F] text-[#FAFAFA] text-[13px] font-medium tracking-[0.04em] hover:bg-[#172824] disabled:bg-[#DEDEDA] disabled:text-[#6E6D67] disabled:cursor-not-allowed transition-colors whitespace-nowrap shadow-[0_8px_18px_rgba(23,40,36,0.16)]"
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={1.6} />
            {inStock ? 'Add to Cart' : 'Out of Stock'}
          </button>
          <button
            type="button"
            onClick={() => navigate('product', { productSlug: product.slug })}
            className="h-11 px-4 rounded-full border border-[#20372F]/30 text-[#172824] text-[13px] font-medium hover:border-[#20372F] transition-colors whitespace-nowrap shrink-0"
          >
            View
          </button>
        </div>
      </div>
    </article>
  );
};

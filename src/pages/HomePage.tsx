import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Dumbbell,
  FileText,
  Gift,
  Leaf,
  PackageCheck,
  Scale,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FAQ_ITEMS } from '../data/seedData';
import { formatINR } from '../utils/format';
import {
  ApparelMedia,
  CHOC_CUTOUT_PATH,
  DARK_FOREST_ROCK_BG,
  EMERALD_ROCK_BG,
  ProductMedia,
} from '../components/common/ProductMedia';
import { ProductCard } from '../components/store/ProductCard';

export const HomePage: React.FC = () => {
  const { state, navigate, addToCart, subscribeNewsletter } = useStore();
  const [featuredWeight, setFeaturedWeight] = useState<'450 g' | '1 kg'>('450 g');
  const [comboPreviewWeight, setComboPreviewWeight] = useState<'450 g + 450 g' | '1 kg + 1 kg'>(
    '450 g + 450 g'
  );
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const activeProducts = state.products.filter((p) => p.active);
  const chocolateProduct =
    activeProducts.find((p) => p.id === 'prod-chocolate') || activeProducts[0];
  const comboProduct = activeProducts.find((p) => p.isCombo);
  const approvedReviews = state.reviews.filter((r) => r.status === 'Approved');

  const featuredVariant =
    chocolateProduct?.variants.find((v) => v.weight === featuredWeight && v.active) ||
    chocolateProduct?.variants[0];

  const selectedComboVariant =
    comboProduct?.variants.find((v) => v.weight === comboPreviewWeight && v.active) ||
    comboProduct?.variants[0];

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    const res = subscribeNewsletter(newsletterEmail);
    setNewsletterMsg({ ok: res.ok, text: res.message });
    if (res.ok) setNewsletterEmail('');
  };

  return (
    <div className="bg-[#F5F4F0] text-[#292B29]">
      {/* 1. CINEMATIC FULL-BLEED HERO — dynamic sunlit emerald forest, sculpted mossy rock & untouched original GNIZZY jar */}
      <section className="relative overflow-hidden bg-[#0E1916] text-[#F5F4F0] border-b border-[#D5AF76]/25">
        {/* Slow ambient cinematic drift backdrop */}
        <img
          src={DARK_FOREST_ROCK_BG}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="animate-hero-drift absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#09120F]/92 via-[#0F1E1A]/58 to-[#09120F]/18 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0D1815]/92 to-transparent pointer-events-none"
        />

        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-8 lg:gap-4 min-h-[560px] sm:min-h-[620px] lg:min-h-[660px] pt-12 sm:pt-16 lg:pt-8 pb-10 lg:pb-0">
            {/* Left Editorial Copy */}
            <div className="lg:col-span-6 lg:pb-20 space-y-6 animate-fade-rise">
              <div className="inline-flex items-center gap-2 glass-emerald-subtle rounded-full px-4 py-1.5 text-[11px] tracking-[0.18em] uppercase text-[#D5AF76] font-medium">
                <Leaf className="w-3.5 h-3.5" strokeWidth={1.6} />
                {state.banners.heroEyebrow}
              </div>

              <h1 className="font-serif text-[46px] sm:text-[62px] lg:text-[74px] leading-[0.98] font-medium tracking-[-0.01em] text-[#FAFAFA] drop-shadow-[0_6px_26px_rgba(0,0,0,0.5)]">
                {state.banners.heroHeadline}
              </h1>

              <p className="text-base sm:text-[18px] leading-relaxed text-[#F5F4F0]/86 max-w-md drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                {state.banners.heroSubheadline}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-full bg-[#D5AF76] text-[#12201C] text-sm font-semibold tracking-[0.04em] hover:bg-[#E4C594] transition-all shadow-[0_14px_34px_rgba(213,175,118,0.3)] whitespace-nowrap"
                >
                  Shop Now
                  <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('combos')}
                  className="inline-flex items-center justify-center h-12 px-8 rounded-full glass-emerald-subtle text-[#FAFAFA] text-sm font-medium tracking-[0.04em] hover:border-[#D5AF76]/70 transition-all whitespace-nowrap"
                >
                  Explore Combos
                </button>
              </div>

              <div className="inline-flex flex-wrap items-center gap-x-5 gap-y-1.5 glass-emerald-subtle rounded-full px-5 py-2.5 text-xs text-[#F5F4F0]/90">
                <span>100% Plant-Based</span>
                <span aria-hidden="true" className="text-[#D5AF76]/70">·</span>
                <span>No Added Sugar</span>
                <span aria-hidden="true" className="text-[#D5AF76]/70">·</span>
                <span>450 g &amp; 1 kg</span>
              </div>
            </div>

            {/* Right stage: untouched original Chocolate jar anchored DEAD-ON the flat sunlit limestone rock top */}
            <div className="lg:col-span-6 relative flex items-end justify-center lg:justify-end min-h-[370px] sm:min-h-[450px] lg:min-h-[610px]">
              <div
                aria-hidden="true"
                className="absolute w-[360px] h-[360px] sm:w-[460px] sm:h-[460px] right-[2%] bottom-[24%] jar-rim-glow pointer-events-none"
              />

              {/* Exact vertical offset placing jar base squarely on top of the sunlit flat stone ledge */}
              <div className="relative flex flex-col items-center lg:mr-[6%] mb-[24%] sm:mb-[25%] lg:mb-[27%]">
                <img
                  src={CHOC_CUTOUT_PATH}
                  alt="GNIZZY Premium Plant Protein Chocolate Flavour 450 g"
                  referrerPolicy="no-referrer"
                  className="relative z-10 w-[215px] sm:w-[270px] lg:w-[300px] h-auto object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.68)] transition-transform duration-500 hover:-translate-y-1"
                />
                {/* Crisp contact shadow anchored on flat rock plane */}
                <div
                  aria-hidden="true"
                  className="w-[84%] h-5 -mt-2.5 rounded-full jar-contact-shadow blur-[4px] pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className="w-[112%] h-8 -mt-5 rounded-full jar-contact-shadow blur-[11px] opacity-85 pointer-events-none"
                />
              </div>

              {/* Floating frosted-glass Dual Combo + real Gym Upper Wear teaser card */}
              {comboProduct && selectedComboVariant && (
                <button
                  type="button"
                  onClick={() => navigate('combos')}
                  className="animate-float-gentle hidden sm:flex absolute bottom-6 left-0 lg:left-4 z-20 items-center gap-3.5 glass-emerald rounded-2xl p-2.5 pr-4 text-left hover:border-[#D5AF76]/60 transition-colors"
                >
                  <div className="w-14 h-14 rounded-xl overflow-hidden border border-[#D5AF76]/35 shrink-0">
                    <ApparelMedia
                      type="upper_wear"
                      image={state.apparel.upper_wear.image}
                      alt={state.apparel.upper_wear.name}
                      darkBackdrop
                    />
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.14em] uppercase text-[#D5AF76]">
                      Free With Dual Combo
                    </p>
                    <p className="font-serif text-lg text-[#FAFAFA] leading-tight">
                      Gym Upper Wear
                    </p>
                    <p className="font-price text-[11px] text-[#F5F4F0]/78 mt-0.5">
                      ₹0 · From {formatINR(selectedComboVariant.price)}
                    </p>
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. BRAND BENEFITS STRIP */}
      <section className="relative bg-[#11201C] text-[#F5F4F0] border-b border-[#D5AF76]/22">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {[
              { icon: Leaf, title: '100% Plant-Based', sub: 'Stated on supplied jar label' },
              { icon: Dumbbell, title: 'High Protein', sub: 'Everyday routine support' },
              { icon: ShieldCheck, title: 'No Added Sugar', sub: 'Clean daily formulation' },
              { icon: PackageCheck, title: 'Easy to Digest', sub: 'Chocolate & Vanilla options' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center gap-3.5 px-4 py-3.5 rounded-xl glass-emerald-subtle hover:border-[#D5AF76]/45 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full border border-[#D5AF76]/45 flex items-center justify-center shrink-0 text-[#D5AF76] bg-[#172824]/70">
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.5} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium tracking-[0.02em] text-[#FAFAFA]">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#F5F4F0]/65 truncate">{item.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. FEATURED PRODUCT — warm ivory sunlit travertine rock stage */}
      {chocolateProduct && featuredVariant && (
        <section className="py-16 lg:py-24 border-b border-[#DEDEDA] bg-[#F5F4F0]">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-6">
                <div className="group aspect-[4/3.6] rounded-2xl overflow-hidden border border-[#DEDEDA] shadow-[0_24px_60px_rgba(23,40,36,0.13)]">
                  <ProductMedia
                    flavour="chocolate"
                    weight={featuredVariant.weight}
                    image={featuredVariant.image || chocolateProduct.image}
                    alt={chocolateProduct.name}
                    showSizeTag
                  />
                </div>
              </div>

              <div className="lg:col-span-6 space-y-6">
                <div>
                  <p className="text-[11px] tracking-[0.18em] uppercase text-[#326D63] font-medium">
                    Signature Product
                  </p>
                  <h2 className="mt-2 font-serif text-[38px] sm:text-[48px] leading-[1.05] font-medium text-[#172824]">
                    {chocolateProduct.name}
                  </h2>
                  <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#4F504B] max-w-lg">
                    {chocolateProduct.description}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs tracking-[0.12em] uppercase text-[#6E6D67]">
                    Choose pack weight
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {(['450 g', '1 kg'] as const).map((w) => {
                      const v = chocolateProduct.variants.find((item) => item.weight === w);
                      if (!v || !v.active) return null;
                      const active = featuredWeight === w;
                      return (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setFeaturedWeight(w)}
                          className={`px-5 py-2.5 rounded-full border text-sm font-price transition-all ${
                            active
                              ? 'bg-[#20372F] text-[#FAFAFA] border-[#20372F] shadow-[0_8px_20px_rgba(23,40,36,0.2)]'
                              : 'bg-[#FAFAFA] text-[#172824] border-[#DEDEDA] hover:border-[#20372F]'
                          }`}
                        >
                          {w} — {formatINR(v.price)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="font-price text-2xl font-semibold text-[#172824]">
                    {formatINR(featuredVariant.price)}
                  </span>
                  {featuredVariant.compareAtPrice > featuredVariant.price && (
                    <span className="font-price text-sm text-[#A6A5A0] line-through">
                      {formatINR(featuredVariant.compareAtPrice)}
                    </span>
                  )}
                  <span className="text-xs text-[#326D63] font-medium">
                    {featuredVariant.stock > 0
                      ? `${featuredVariant.stock} available (SKU: ${featuredVariant.sku})`
                      : 'Out of stock'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    disabled={featuredVariant.stock <= 0}
                    onClick={() => addToCart(chocolateProduct.id, featuredVariant.id, 1)}
                    className="h-12 px-8 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium tracking-[0.04em] hover:bg-[#172824] disabled:bg-[#DEDEDA] disabled:text-[#6E6D67] transition-all shadow-[0_12px_26px_rgba(23,40,36,0.2)]"
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('product', { productSlug: chocolateProduct.slug })
                    }
                    className="h-12 px-7 rounded-full border border-[#20372F]/35 text-[#172824] text-sm font-medium hover:border-[#20372F] transition-colors"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. START WITH THE FAVOURITES */}
      <section className="py-16 lg:py-24 bg-[#F5F4F0]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#326D63] font-medium">
                Curated Catalogue
              </p>
              <h2 className="mt-2 font-serif text-[36px] sm:text-[46px] leading-tight font-medium text-[#172824]">
                Start with the favourites.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#20372F] hover:text-[#326D63] whitespace-nowrap self-start sm:self-auto"
            >
              View All
              <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {activeProducts.slice(0, 3).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. DUAL COMBO CAMPAIGN — REAL Chocolate jar + 3D Vanilla companion + REAL attached Gym Upper Wear */}
      <section className="relative overflow-hidden bg-[#101C18] text-[#F5F4F0] border-y border-[#D5AF76]/28">
        <img
          src={EMERALD_ROCK_BG}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-bottom opacity-68 select-none pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0B1512]/94 via-[#12221D]/80 to-[#0B1512]/58 pointer-events-none"
        />

        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2 text-[#D5AF76] text-[11px] tracking-[0.18em] uppercase font-medium">
                <Gift className="w-4 h-4" strokeWidth={1.6} />
                {state.banners.dualComboEyebrow}
              </div>
              <h2 className="font-serif text-[38px] sm:text-[46px] leading-[1.05] font-medium text-[#FAFAFA]">
                {state.banners.dualComboHeadline}
              </h2>
              <p className="text-[15px] sm:text-base leading-relaxed text-[#F5F4F0]/82">
                {state.banners.dualComboSubheadline}
              </p>

              {/* Dynamic interactive pack switcher inside the campaign */}
              {comboProduct && (
                <div className="space-y-2.5">
                  <p className="text-[11px] tracking-[0.14em] uppercase text-[#D5AF76]/90">
                    Select Combo Size
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(['450 g + 450 g', '1 kg + 1 kg'] as const).map((w) => {
                      const v = comboProduct.variants.find((item) => item.weight === w);
                      if (!v) return null;
                      const active = comboPreviewWeight === w;
                      return (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setComboPreviewWeight(w)}
                          className={`px-4 py-2 rounded-full text-xs font-price border transition-all ${
                            active
                              ? 'bg-[#D5AF76] text-[#12201C] border-[#D5AF76] font-semibold'
                              : 'glass-emerald-subtle text-[#F5F4F0] hover:border-[#D5AF76]/60'
                          }`}
                        >
                          {w} · {formatINR(v.price)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <ul className="space-y-2 text-sm text-[#F5F4F0]/88">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#D5AF76] mt-0.5 shrink-0" strokeWidth={2} />
                  <span>One complimentary gym upper wear (₹0) automatically added per combo</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#D5AF76] mt-0.5 shrink-0" strokeWidth={2} />
                  <span>Choose any available apparel size (S–XXL) in your cart</span>
                </li>
              </ul>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                {comboProduct && selectedComboVariant && (
                  <button
                    type="button"
                    disabled={selectedComboVariant.stock <= 0}
                    onClick={() => addToCart(comboProduct.id, selectedComboVariant.id, 1)}
                    className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-full bg-[#D5AF76] text-[#12201C] text-sm font-semibold tracking-[0.04em] hover:bg-[#E4C594] transition-colors shadow-[0_12px_30px_rgba(213,175,118,0.3)] whitespace-nowrap"
                  >
                    Add Dual Combo ({formatINR(selectedComboVariant.price)})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    navigate('product', {
                      productSlug: comboProduct?.slug || 'chocolate-vanilla-dual-combo',
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full glass-emerald-subtle text-[#FAFAFA] text-sm font-medium hover:border-[#D5AF76]/60 whitespace-nowrap"
                >
                  Explore Details
                  <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch">
              <div className="group sm:col-span-7 aspect-[4/3.5] sm:aspect-auto sm:min-h-[390px] rounded-2xl overflow-hidden border border-[#D5AF76]/35 shadow-[0_24px_60px_rgba(0,0,0,0.48)]">
                <ProductMedia
                  flavour="dual-combo"
                  weight={comboPreviewWeight}
                  alt="GNIZZY Chocolate + Vanilla Dual Combo"
                  darkBackdrop
                  showSizeTag
                />
              </div>
              <div className="group sm:col-span-5 flex flex-col rounded-2xl overflow-hidden glass-emerald">
                <div className="flex-1 min-h-[260px]">
                  <ApparelMedia
                    type="upper_wear"
                    image={state.apparel.upper_wear.image}
                    alt={state.apparel.upper_wear.name}
                    darkBackdrop
                  />
                </div>
                <div className="p-4 border-t border-[#D5AF76]/22 text-center bg-[#0D1815]/55">
                  <p className="text-[11px] tracking-[0.14em] uppercase text-[#D5AF76]">
                    Complimentary · ₹0
                  </p>
                  <p className="font-serif text-xl text-[#FAFAFA] mt-0.5">
                    {state.apparel.upper_wear.name}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. 10TH CUSTOMER MILESTONE REWARD SHOWCASE — featuring the REAL attached Gym Lower Wear */}
      <section className="py-16 lg:py-22 bg-[#F5F4F0] border-b border-[#DEDEDA]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-2xl overflow-hidden bg-[#FAFAFA] border border-[#DEDEDA] shadow-[0_20px_50px_rgba(23,40,36,0.08)]">
            <div className="group lg:col-span-5 aspect-[4/4.3] lg:aspect-auto lg:h-full min-h-[340px] max-h-[480px] overflow-hidden">
              <ApparelMedia
                type="lower_wear"
                image={state.apparel.lower_wear.image}
                alt={state.apparel.lower_wear.name}
              />
            </div>

            <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 space-y-5">
              <div className="inline-flex items-center gap-2 text-[#8E6F3F] text-[11px] tracking-[0.16em] uppercase font-medium">
                <Trophy className="w-4 h-4" strokeWidth={1.6} />
                {state.settings.tenthCustomerTitle}
              </div>
              <h2 className="font-serif text-[36px] sm:text-[44px] leading-[1.06] font-medium text-[#172824]">
                Every 10th distinct first-time paid order unlocks gym lower wear.
              </h2>
              <p className="text-[15px] text-[#4F504B] leading-relaxed max-w-xl">
                {state.settings.tenthCustomerTerms}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('shop')}
                  className="h-11 px-7 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium hover:bg-[#172824] transition-colors"
                >
                  Shop Eligible Products
                </button>
                <button
                  type="button"
                  onClick={() => navigate('account', { accountTab: 'rewards' })}
                  className="h-11 px-7 rounded-full border border-[#20372F]/35 text-[#172824] text-sm font-medium hover:border-[#20372F]"
                >
                  View Campaign Terms
                </button>
              </div>
              <p className="text-[11px] text-[#6E6D67]">
                Eligibility is calculated strictly after payment confirmation — never promised in
                advance.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. BRAND PHILOSOPHY — Cinematic dark emerald stone */}
      <section className="relative overflow-hidden bg-[#172824] text-[#F5F4F0] border-b border-[#D5AF76]/22">
        <img
          src={EMERALD_ROCK_BG}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-50 select-none pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-l from-[#0E1A16]/92 via-[#172824]/78 to-[#0E1A16]/55 pointer-events-none"
        />
        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="group lg:col-span-5">
              <div className="aspect-[4/3.4] rounded-2xl overflow-hidden border border-[#D5AF76]/30 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
                <ProductMedia
                  flavour="chocolate"
                  weight="450 g"
                  alt="GNIZZY Premium Plant Protein philosophy showcase"
                  darkBackdrop
                />
              </div>
            </div>
            <div className="lg:col-span-7 glass-emerald rounded-2xl p-8 sm:p-10 lg:p-12 space-y-5">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#D5AF76]">
                Brand Philosophy
              </p>
              <h2 className="font-serif text-[38px] sm:text-[48px] leading-[1.06] font-medium text-[#FAFAFA]">
                {state.banners.philosophyHeadline}
              </h2>
              <p className="text-[15px] sm:text-base leading-relaxed text-[#F5F4F0]/82 max-w-xl">
                {state.banners.philosophyBody}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="h-11 px-7 rounded-full border border-[#D5AF76]/60 text-[#FAFAFA] text-sm font-medium hover:bg-[#D5AF76] hover:text-[#12201C] transition-colors"
                >
                  Learn About GNIZZY
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. PRODUCT TRANSPARENCY */}
      <section className="py-16 lg:py-24 bg-[#F5F4F0] border-b border-[#DEDEDA]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-10">
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#326D63] font-medium">
              Transparency
            </p>
            <h2 className="mt-2 font-serif text-[36px] sm:text-[44px] leading-tight font-medium text-[#172824]">
              Know what&apos;s in your jar.
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] text-[#5B5C57] leading-relaxed">
              We present only verified packaging claims and leave full nutrition tables and test
              reports clear until official client documents are supplied.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: 'Verified Jar Claims',
                body: '100% Plant-Based, High Protein, No Added Sugar, and Easy to Digest — reflected exactly from the supplied Chocolate jar packaging.',
              },
              {
                icon: FileText,
                title: 'Nutrition Label Disclosure',
                body: 'No fabricated macro figures or placeholder certificates appear anywhere on this storefront. Official nutrition panels will be entered directly before launch.',
              },
              {
                icon: Scale,
                title: 'Independent SKU Tracking',
                body: 'Every flavour and pack size (450 g, 1 kg, and both Dual Combos) carries its own SKU, pricing, and live inventory count.',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-7 space-y-3 shadow-[0_8px_24px_rgba(23,40,36,0.04)] hover:border-[#D5AF76]/55 transition-colors"
                >
                  <div className="w-11 h-11 rounded-full border border-[#DEDEDA] bg-[#F5F4F0] flex items-center justify-center text-[#20372F]">
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.6} />
                  </div>
                  <h3 className="font-serif text-[26px] font-medium text-[#172824]">{card.title}</h3>
                  <p className="text-sm text-[#5B5C57] leading-relaxed">{card.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. CUSTOMER REVIEWS */}
      <section className="py-16 lg:py-24 bg-[#FAFAFA] border-b border-[#DEDEDA]">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#326D63] font-medium">
                Community Feedback
              </p>
              <h2 className="mt-2 font-serif text-[36px] sm:text-[44px] leading-tight font-medium text-[#172824]">
                Loved on repeat.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="text-sm font-medium text-[#20372F] hover:text-[#326D63] self-start sm:self-auto"
            >
              Browse Products
            </button>
          </div>

          {approvedReviews.length === 0 ? (
            <div className="bg-[#F5F4F0] border border-[#DEDEDA] rounded-2xl px-6 py-12 text-center max-w-2xl mx-auto">
              <Sparkles className="w-6 h-6 text-[#D5AF76] mx-auto mb-3" strokeWidth={1.5} />
              <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#172824]">
                Verified reviews will appear here.
              </h3>
              <p className="mt-2.5 text-sm sm:text-[15px] text-[#5B5C57] leading-relaxed max-w-md mx-auto">
                We never publish fabricated ratings or placeholder testimonials. Once verified
                customers share feedback after purchase, approved reviews will be featured here.
              </p>
              <button
                type="button"
                onClick={() =>
                  navigate('product', { productSlug: 'chocolate-plant-protein' })
                }
                className="mt-6 h-11 px-7 rounded-full border border-[#20372F] text-[#172824] text-sm font-medium hover:bg-[#20372F] hover:text-[#FAFAFA] transition-colors"
              >
                Explore Product &amp; Reviews Tab
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {approvedReviews.slice(0, 6).map((rev) => (
                <article
                  key={rev.id}
                  className="bg-[#F5F4F0] border border-[#DEDEDA] rounded-xl p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="font-price text-xs text-[#8E6F3F] tracking-[0.06em]">
                      {'★'.repeat(rev.rating)}
                      {'☆'.repeat(Math.max(0, 5 - rev.rating))}
                    </p>
                    <h3 className="mt-2 font-serif text-xl font-medium text-[#172824]">
                      {rev.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#4F504B] leading-relaxed">{rev.body}</p>
                  </div>
                  <div className="text-xs text-[#6E6D67] border-t border-[#DEDEDA] pt-3">
                    <span>{rev.customerName}</span>
                    {rev.verifiedPurchase && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="text-[#326D63]">Verified Purchase</span>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 10. FAQ */}
      <section className="py-16 lg:py-24 bg-[#F5F4F0]">
        <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#326D63] font-medium">
              Support
            </p>
            <h2 className="mt-2 font-serif text-[36px] sm:text-[44px] leading-tight font-medium text-[#172824]">
              Questions, answered.
            </h2>
          </div>

          <div className="divide-y divide-[#DEDEDA] border-y border-[#DEDEDA]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="text-[15px] sm:text-base font-medium text-[#172824]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#20372F] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      strokeWidth={1.7}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-8 text-sm text-[#5B5C57] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 11. NEWSLETTER — frosted dark-emerald glass with real GNIZZY jar resting on mossy stone */}
      <section className="pb-16 lg:pb-24 px-4 sm:px-6 lg:px-8">
        <div className="relative max-w-[1260px] mx-auto rounded-2xl overflow-hidden border border-[#D5AF76]/30 shadow-[0_28px_64px_rgba(12,24,20,0.3)] bg-[#111E1A]">
          <img
            src="/src/assets/images/footer_botanical_stone_1798732473888.jpg"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-right select-none pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0D1815]/92 via-[#152621]/74 to-[#0D1815]/28 pointer-events-none"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 p-6 sm:p-10 lg:p-12">
            <div className="lg:col-span-7 glass-emerald rounded-2xl p-7 sm:p-9 space-y-4">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#D5AF76]">
                Stay Updated
              </p>
              <h2 className="font-serif text-[32px] sm:text-[42px] leading-tight font-medium text-[#FAFAFA]">
                {state.banners.newsletterHeadline}
              </h2>
              <p className="text-sm sm:text-[15px] text-[#F5F4F0]/80 max-w-lg">
                {state.banners.newsletterSubheadline}
              </p>

              <form
                onSubmit={handleNewsletter}
                className="pt-2 flex flex-col sm:flex-row gap-3"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 h-12 px-5 rounded-full bg-[#FAFAFA]/95 text-[#172824] placeholder:text-[#7E7D77] text-sm focus:outline-none focus:ring-2 focus:ring-[#D5AF76]"
                />
                <button
                  type="submit"
                  className="h-12 px-8 rounded-full bg-[#D5AF76] text-[#12201C] text-sm font-semibold tracking-[0.04em] hover:bg-[#E4C594] transition-colors whitespace-nowrap"
                >
                  Subscribe
                </button>
              </form>
              {newsletterMsg && (
                <p
                  className={`text-xs ${
                    newsletterMsg.ok ? 'text-[#D5AF76]' : 'text-[#F2A6A6]'
                  }`}
                >
                  {newsletterMsg.text}
                </p>
              )}
            </div>

            {/* Real product jar placed cleanly beside newsletter form */}
            <div className="hidden lg:flex lg:col-span-5 items-end justify-center relative">
              <div
                aria-hidden="true"
                className="absolute w-64 h-64 jar-rim-glow pointer-events-none"
              />
              <div className="relative flex flex-col items-center">
                <img
                  src={CHOC_CUTOUT_PATH}
                  alt="GNIZZY Chocolate Premium Plant Protein"
                  referrerPolicy="no-referrer"
                  className="relative z-10 w-[195px] h-auto object-contain drop-shadow-[0_22px_34px_rgba(0,0,0,0.58)]"
                />
                <div
                  aria-hidden="true"
                  className="w-[82%] h-5 -mt-2 rounded-full jar-contact-shadow blur-[4px]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

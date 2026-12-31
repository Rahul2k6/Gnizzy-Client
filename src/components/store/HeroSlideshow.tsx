import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gift,
  Layers,
  Leaf,
  Pause,
  Play,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { DEFAULT_HERO_SLIDES } from '../../data/seedData';
import type { HeroSlide } from '../../types/store';
import { formatINR } from '../../utils/format';
import {
  ApparelMedia,
  CHOC_CUTOUT_PATH,
  DARK_FOREST_ROCK_BG,
  EMERALD_ROCK_BG,
  RealisticVanillaJar,
} from '../common/ProductMedia';

type PoseItemKey = 'chocolate' | 'vanilla' | 'chocolate-1kg' | 'upper_wear' | 'lower_wear';

const POSE_ORDER: PoseItemKey[] = [
  'chocolate',
  'vanilla',
  'upper_wear',
  'lower_wear',
  'chocolate-1kg',
];

export const HeroSlideshow: React.FC = () => {
  const { state, navigate, addToCart } = useStore();

  const slides: HeroSlide[] = useMemo(() => {
    const enabled = (state.heroSlides || DEFAULT_HERO_SLIDES).filter((s) => s.enabled);
    return enabled.length > 0 ? enabled : DEFAULT_HERO_SLIDES;
  }, [state.heroSlides]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [poseMode, setPoseMode] = useState(true);
  const [autoPlay, setAutoPlay] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [overrideFront, setOverrideFront] = useState<PoseItemKey | null>(null);

  const safeIndex = activeIndex % slides.length;
  const currentSlide = slides[safeIndex];

  const comboProduct = state.products.find((p) => p.isCombo && p.active);
  const comboVariant = comboProduct?.variants.find((v) => v.active);

  // Auto-advance slideshow when playing and not hovered
  useEffect(() => {
    if (!autoPlay || hovered || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setOverrideFront(null);
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [autoPlay, hovered, slides.length]);

  const goPrev = () => {
    setOverrideFront(null);
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setOverrideFront(null);
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const selectSlide = (idx: number) => {
    setOverrideFront(null);
    setActiveIndex(idx);
  };

  const frontKey: PoseItemKey =
    overrideFront ||
    (currentSlide.poseCenter === 'vanilla'
      ? 'vanilla'
      : currentSlide.poseCenter === 'upper_wear'
      ? 'upper_wear'
      : currentSlide.poseCenter === 'lower_wear'
      ? 'lower_wear'
      : 'chocolate');

  // Build symmetric 7-slot receding depth formation:
  // [-3, -2, -1, 0 (front), +1, +2, +3]
  const depthItems = useMemo(() => {
    const others = POSE_ORDER.filter((k) => k !== frontKey);
    const left1 = others[0];
    const right1 = others[1];
    const left2 = others[2];
    const right2 = others[3];
    const left3: PoseItemKey = frontKey === 'chocolate' ? 'vanilla' : 'chocolate';
    const right3: PoseItemKey = frontKey === 'chocolate-1kg' ? 'vanilla' : 'chocolate-1kg';
    return [
      { id: 'echo-left', key: left3, slot: -3 },
      { id: `main-${left2}`, key: left2, slot: -2 },
      { id: `main-${left1}`, key: left1, slot: -1 },
      { id: 'echo-right', key: right3, slot: 3 },
      { id: `main-${right2}`, key: right2, slot: 2 },
      { id: `main-${right1}`, key: right1, slot: 1 },
      { id: `main-${frontKey}`, key: frontKey, slot: 0 },
    ];
  }, [frontKey]);

  const renderPoseItem = (key: PoseItemKey, isFront: boolean) => {
    if (key === 'chocolate' || key === 'chocolate-1kg') {
      return (
        <div className="relative flex flex-col items-center">
          <img
            src={CHOC_CUTOUT_PATH}
            alt={
              key === 'chocolate-1kg'
                ? 'GNIZZY Chocolate Plant Protein 1 kg'
                : 'GNIZZY Chocolate Plant Protein 450 g'
            }
            referrerPolicy="no-referrer"
            className={`${
              key === 'chocolate-1kg' ? 'w-[205px] sm:w-[235px] lg:w-[265px]' : 'w-[195px] sm:w-[225px] lg:w-[252px]'
            } h-auto object-contain select-none ${
              isFront
                ? 'drop-shadow-[0_28px_42px_rgba(0,0,0,0.78)]'
                : 'drop-shadow-[0_18px_28px_rgba(0,0,0,0.65)]'
            }`}
          />
          <div
            aria-hidden="true"
            className="w-[84%] h-4 -mt-2 rounded-full jar-contact-shadow blur-[4px]"
          />
          {isFront && key === 'chocolate-1kg' && (
            <span className="mt-1 px-2.5 py-0.5 rounded-full glass-emerald-subtle text-[10px] font-price tracking-[0.1em] uppercase text-[#D5AF76]">
              1 kg Pack
            </span>
          )}
        </div>
      );
    }

    if (key === 'vanilla') {
      return (
        <div className="relative w-[160px] sm:w-[185px] lg:w-[208px] flex flex-col items-center">
          <RealisticVanillaJar weight="450 g" dark />
          <div
            aria-hidden="true"
            className="w-[88%] h-4 -mt-1.5 rounded-full jar-contact-shadow blur-[4px]"
          />
        </div>
      );
    }

    if (key === 'upper_wear') {
      return (
        <div
          className={`relative w-[170px] sm:w-[205px] lg:w-[230px] aspect-[4/4.6] rounded-2xl overflow-hidden border ${
            isFront ? 'border-[#D5AF76]/70 shadow-[0_28px_48px_rgba(0,0,0,0.75)]' : 'border-white/20 shadow-[0_18px_28px_rgba(0,0,0,0.6)]'
          }`}
        >
          <ApparelMedia
            type="upper_wear"
            image={state.apparel.upper_wear.image}
            alt={state.apparel.upper_wear.name}
            darkBackdrop
          />
          <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#09120F]/90 to-transparent text-center">
            <p className="text-[9px] tracking-[0.14em] uppercase text-[#D5AF76]">Free · ₹0</p>
            <p className="font-serif text-sm text-[#FAFAFA] leading-tight">Gym Upper Wear</p>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`relative w-[170px] sm:w-[205px] lg:w-[230px] aspect-[4/4.6] rounded-2xl overflow-hidden border ${
          isFront ? 'border-[#D5AF76]/70 shadow-[0_28px_48px_rgba(0,0,0,0.75)]' : 'border-white/20 shadow-[0_18px_28px_rgba(0,0,0,0.6)]'
        }`}
      >
        <ApparelMedia
          type="lower_wear"
          image={state.apparel.lower_wear.image}
          alt={state.apparel.lower_wear.name}
          darkBackdrop
        />
        <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#09120F]/90 to-transparent text-center">
          <p className="text-[9px] tracking-[0.14em] uppercase text-[#D5AF76]">10th Customer</p>
          <p className="font-serif text-sm text-[#FAFAFA] leading-tight">Gym Lower Wear</p>
        </div>
      </div>
    );
  };

  const getSlotTransformStyle = (slot: number): React.CSSProperties => {
    if (!poseMode && slot !== 0) {
      return {
        opacity: 0,
        transform: `translate3d(${slot * 20}%, -10%, 0) scale(0.4)`,
        pointerEvents: 'none',
        zIndex: 0,
      };
    }

    if (slot === 0) {
      return {
        opacity: 1,
        transform: 'translate3d(0%, 0%, 0) scale(1)',
        zIndex: 40,
        filter: 'brightness(1.03)',
      };
    }
    const abs = Math.abs(slot);
    const dir = slot < 0 ? -1 : 1;

    if (abs === 1) {
      return {
        opacity: 0.9,
        transform: `translate3d(${dir * 46}%, -6%, 0) scale(0.76)`,
        zIndex: 30,
        filter: 'brightness(0.84)',
      };
    }
    if (abs === 2) {
      return {
        opacity: 0.68,
        transform: `translate3d(${dir * 82}%, -12%, 0) scale(0.58)`,
        zIndex: 20,
        filter: 'brightness(0.66) blur(0.4px)',
      };
    }
    return {
      opacity: 0.42,
      transform: `translate3d(${dir * 112}%, -17%, 0) scale(0.43)`,
      zIndex: 10,
      filter: 'brightness(0.48) blur(1px)',
    };
  };

  const slideBg =
    currentSlide.mode === 'combo' || currentSlide.mode === 'milestone'
      ? EMERALD_ROCK_BG
      : DARK_FOREST_ROCK_BG;

  const SlideIcon =
    currentSlide.mode === 'combo'
      ? Gift
      : currentSlide.mode === 'milestone'
      ? Trophy
      : currentSlide.mode === 'vanilla'
      ? Sparkles
      : Leaf;

  return (
    <section
      className="relative overflow-hidden bg-[#0E1916] text-[#F5F4F0] border-b border-[#D5AF76]/28"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label="GNIZZY Product and Offer Slideshow"
    >
      {/* Crossfading cinematic forest & rock stage backdrop */}
      <img
        key={slideBg}
        src={slideBg}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="animate-hero-drift absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none transition-opacity duration-700"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#08110E]/94 via-[#0E1D18]/68 to-[#08110E]/34 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0A1411]/95 via-[#0A1411]/55 to-transparent pointer-events-none"
      />

      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-4 min-h-[600px] sm:min-h-[650px] lg:min-h-[675px] pt-10 sm:pt-12 lg:pt-8 pb-20 lg:pb-16">
          {/* LEFT: Editorial Copy & Offer CTA */}
          <div
            key={currentSlide.id}
            className="lg:col-span-5 space-y-5 animate-fade-rise z-20"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 glass-emerald-subtle rounded-full px-3.5 py-1.5 text-[11px] tracking-[0.16em] uppercase text-[#D5AF76] font-medium">
                <SlideIcon className="w-3.5 h-3.5" strokeWidth={1.6} />
                {currentSlide.eyebrow}
              </span>
              {currentSlide.offerBadge && (
                <span className="inline-flex items-center rounded-full bg-[#D5AF76]/18 border border-[#D5AF76]/55 px-3 py-1 text-[11px] font-medium text-[#F5DEB4] tracking-[0.04em]">
                  {currentSlide.offerBadge}
                </span>
              )}
            </div>

            <h1 className="font-serif text-[42px] sm:text-[56px] lg:text-[66px] leading-[0.98] font-medium tracking-[-0.01em] text-[#FAFAFA] drop-shadow-[0_6px_26px_rgba(0,0,0,0.5)]">
              {currentSlide.headline}
            </h1>

            <p className="text-[15px] sm:text-[17px] leading-relaxed text-[#F5F4F0]/86 max-w-md drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
              {currentSlide.subheadline}
            </p>

            {/* Quick actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (currentSlide.ctaProductSlug) {
                    navigate('product', { productSlug: currentSlide.ctaProductSlug });
                  } else {
                    navigate(currentSlide.ctaRoute);
                  }
                }}
                className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-[#D5AF76] text-[#12201C] text-sm font-semibold tracking-[0.04em] hover:bg-[#E4C594] transition-all shadow-[0_14px_34px_rgba(213,175,118,0.3)] whitespace-nowrap"
              >
                {currentSlide.ctaLabel}
                <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
              </button>

              {currentSlide.mode === 'combo' && comboProduct && comboVariant ? (
                <button
                  type="button"
                  onClick={() => addToCart(comboProduct.id, comboVariant.id, 1)}
                  className="inline-flex items-center justify-center h-12 px-6 rounded-full glass-emerald-subtle text-[#FAFAFA] text-sm font-medium hover:border-[#D5AF76]/70 transition-all whitespace-nowrap"
                >
                  Quick Add · {formatINR(comboVariant.price)}
                </button>
              ) : (
                currentSlide.secondaryCtaLabel &&
                currentSlide.secondaryCtaRoute && (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(currentSlide.secondaryCtaRoute!, {
                        accountTab:
                          currentSlide.secondaryCtaRoute === 'account' ? 'rewards' : undefined,
                      })
                    }
                    className="inline-flex items-center justify-center h-12 px-6 rounded-full glass-emerald-subtle text-[#FAFAFA] text-sm font-medium hover:border-[#D5AF76]/70 transition-all whitespace-nowrap"
                  >
                    {currentSlide.secondaryCtaLabel}
                  </button>
                )
              )}
            </div>

            {/* Interactive Pose Mode toggle + spotlight selector */}
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPoseMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[11px] tracking-[0.08em] uppercase border transition-all ${
                  poseMode
                    ? 'bg-[#D5AF76]/22 text-[#F5DEB4] border-[#D5AF76]/60'
                    : 'glass-emerald-subtle text-[#F5F4F0]/75'
                }`}
              >
                <Layers className="w-3.5 h-3.5" strokeWidth={1.6} />
                Pose Mode: {poseMode ? 'On' : 'Solo'}
              </button>
              {poseMode && (
                <span className="text-[11px] text-[#F5F4F0]/60">
                  Click any side product to bring it forward
                </span>
              )}
            </div>
          </div>

          {/* RIGHT: Layered 3D Pose Mode Stage (front product + receding back-left & back-right lineup) */}
          <div className="lg:col-span-7 relative flex flex-col items-center justify-end min-h-[340px] sm:min-h-[420px] lg:min-h-[520px]">
            {/* Warm golden rim backlight */}
            <div
              aria-hidden="true"
              className="absolute w-[340px] h-[340px] sm:w-[480px] sm:h-[440px] bottom-[10%] jar-rim-glow pointer-events-none"
            />
            {/* Sculpted subtle glass plinth line grounding the entire depth lineup */}
            <div
              aria-hidden="true"
              className="absolute bottom-[6%] left-[6%] right-[6%] h-10 rounded-[100%] bg-gradient-to-b from-white/10 to-transparent border-t border-[#D5AF76]/30 blur-[0.5px] pointer-events-none"
            />

            <div className="relative w-full h-[300px] sm:h-[360px] lg:h-[420px] flex items-end justify-center">
              {depthItems.map(({ id, key, slot }) => {
                const isFront = slot === 0;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      if (isFront) {
                        if (key === 'chocolate' || key === 'chocolate-1kg') {
                          navigate('product', { productSlug: 'chocolate-plant-protein' });
                        } else if (key === 'vanilla') {
                          navigate('product', { productSlug: 'vanilla-plant-protein' });
                        } else if (key === 'upper_wear') {
                          navigate('combos');
                        } else {
                          navigate('account', { accountTab: 'rewards' });
                        }
                      } else {
                        setOverrideFront(key);
                      }
                    }}
                    aria-label={isFront ? `View featured ${key}` : `Bring ${key} to front`}
                    style={getSlotTransformStyle(slot)}
                    className={`absolute bottom-[8%] flex items-end justify-center origin-bottom transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none ${
                      isFront ? 'cursor-pointer' : 'cursor-pointer hover:brightness-100'
                    }`}
                  >
                    {renderPoseItem(key, isFront)}
                  </button>
                );
              })}
            </div>

            {/* Active front-spotlight caption pill */}
            <div className="relative z-40 mt-2 inline-flex items-center gap-3 glass-emerald rounded-full px-4 py-1.5 text-[11px] text-[#F5F4F0]/90">
              <span className="text-[#D5AF76] uppercase tracking-[0.12em]">Front</span>
              <span className="font-medium">
                {frontKey === 'chocolate'
                  ? 'Chocolate Plant Protein (450 g)'
                  : frontKey === 'chocolate-1kg'
                  ? 'Chocolate Plant Protein (1 kg)'
                  : frontKey === 'vanilla'
                  ? 'Vanilla Plant Protein (450 g)'
                  : frontKey === 'upper_wear'
                  ? 'Free Gym Upper Wear (Dual Combo)'
                  : 'Gym Lower Wear (10th Customer)'}
              </span>
              {poseMode && (
                <span className="hidden sm:inline text-[#F5F4F0]/55">
                  · Depth lineup · 7 positions
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Slideshow Navigation Bar */}
      <div className="absolute bottom-4 inset-x-0 z-30 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          {slides.map((s, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => selectSlide(idx)}
                aria-label={`Go to slide ${idx + 1}: ${s.headline}`}
                className={`group flex items-center gap-2 h-8 px-2.5 sm:px-3.5 rounded-full transition-all border ${
                  active
                    ? 'bg-[#D5AF76]/20 border-[#D5AF76]/70 text-[#FAFAFA]'
                    : 'bg-black/30 border-white/12 text-[#F5F4F0]/65 hover:border-white/35'
                }`}
              >
                <span className="font-price text-[10px] font-semibold">
                  0{idx + 1}
                </span>
                <span className="hidden md:inline text-[11px] whitespace-nowrap">
                  {s.mode === 'pose'
                    ? 'Pose Lineup'
                    : s.mode === 'combo'
                    ? 'Combo Offer'
                    : s.mode === 'milestone'
                    ? '10th Reward'
                    : 'Vanilla'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            aria-label={autoPlay ? 'Pause slideshow' : 'Play slideshow'}
            className="w-9 h-9 rounded-full glass-emerald-subtle flex items-center justify-center text-[#F5F4F0] hover:border-[#D5AF76]/70 transition-colors"
          >
            {autoPlay ? (
              <Pause className="w-3.5 h-3.5" strokeWidth={1.7} />
            ) : (
              <Play className="w-3.5 h-3.5" strokeWidth={1.7} />
            )}
          </button>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="w-9 h-9 rounded-full glass-emerald-subtle flex items-center justify-center text-[#F5F4F0] hover:border-[#D5AF76]/70 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.7} />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="w-9 h-9 rounded-full glass-emerald-subtle flex items-center justify-center text-[#F5F4F0] hover:border-[#D5AF76]/70 transition-colors"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={1.7} />
          </button>
        </div>
      </div>
    </section>
  );
};

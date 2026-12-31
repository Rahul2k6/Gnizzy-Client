import React, { useState } from 'react';
import {
  ORIGINAL_CHOCOLATE_JAR_PATH,
  ORIGINAL_LOWER_WEAR_PATH,
  ORIGINAL_UPPER_WEAR_PATH,
} from '../../data/seedData';
import type { ApparelType, FlavourType } from '../../types/store';

export const CHOC_CUTOUT_PATH = '/assets/gnizzy_choc_cutout.png';
export const IVORY_ROCK_BG = '/src/assets/images/ivory_stone_rock_stage_1798732472185.jpg';
export const DARK_FOREST_ROCK_BG = '/src/assets/images/hero_forest_rock_stage_1798732471645.jpg';
export const EMERALD_ROCK_BG = '/src/assets/images/emerald_philosophy_rock_1798732472918.jpg';

interface ProductMediaProps {
  flavour: FlavourType;
  weight?: string;
  image?: string;
  alt: string;
  darkBackdrop?: boolean;
  className?: string;
  showSizeTag?: boolean;
}

/**
 * Composites the exact untouched original GNIZZY Chocolate jar cutout directly onto
 * the flat horizontal rock ledge of our cinematic ivory travertine and dark emerald
 * basalt photography with dual-layer ambient-occlusion contact shadows.
 */
export const ProductMedia: React.FC<ProductMediaProps> = ({
  flavour,
  weight,
  image,
  alt,
  darkBackdrop = false,
  className = '',
  showSizeTag = false,
}) => {
  const [imgError, setImgError] = useState(false);

  const isCustomUploaded =
    image && image !== ORIGINAL_CHOCOLATE_JAR_PATH && image.trim().length > 0;
  const resolvedChocSrc = isCustomUploaded
    ? image
    : imgError
    ? ORIGINAL_CHOCOLATE_JAR_PATH
    : CHOC_CUTOUT_PATH;
  const stageBg = darkBackdrop ? EMERALD_ROCK_BG : IVORY_ROCK_BG;
  // Exact vertical coordinate matching the flat horizontal top surface of each generated rock slab
  const rockTopBottomClass = darkBackdrop ? 'bottom-[26%]' : 'bottom-[32%]';

  if (flavour === 'dual-combo') {
    return (
      <div
        className={`relative w-full h-full overflow-hidden ${
          darkBackdrop ? 'bg-[#101C18]' : 'bg-[#EFECE5]'
        } ${className}`}
      >
        <img
          src={stageBg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-bottom select-none pointer-events-none"
        />
        {darkBackdrop && (
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1512]/55 via-transparent to-[#0B1512]/32 pointer-events-none" />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-x-[10%] top-[10%] bottom-[26%] jar-rim-glow pointer-events-none"
        />

        <div className={`absolute inset-x-0 ${rockTopBottomClass} flex items-end justify-center px-3`}>
          <div className="relative flex items-end justify-center w-full max-w-[350px]">
            {/* Grounded dual-jar contact shadow directly on the flat rock surface */}
            <div
              aria-hidden="true"
              className={`absolute -bottom-1.5 left-[8%] right-[8%] h-4 rounded-full blur-[4px] pointer-events-none ${
                darkBackdrop ? 'jar-contact-shadow' : 'jar-contact-shadow-ivory'
              }`}
            />
            <div
              aria-hidden="true"
              className={`absolute -bottom-3 left-[4%] right-[4%] h-7 rounded-full blur-[11px] opacity-70 pointer-events-none ${
                darkBackdrop ? 'jar-contact-shadow' : 'jar-contact-shadow-ivory'
              }`}
            />
            <div className="relative z-10 w-[56%] flex items-end justify-center -mr-5">
              <img
                src={resolvedChocSrc}
                alt={`${alt} — Chocolate jar`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-auto max-h-[250px] object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.38)] transition-transform duration-300 ease-out group-hover:-translate-y-1"
              />
            </div>
            <div className="relative z-0 w-[44%] mb-[2px] transition-transform duration-300 ease-out group-hover:-translate-y-0.5">
              <RealisticVanillaJar
                weight={weight?.split('+')[1]?.trim() || '450 g'}
                dark={darkBackdrop}
              />
            </div>
          </div>
        </div>

        {showSizeTag && weight && (
          <span
            className={`absolute bottom-3 left-3 z-20 text-[11px] tracking-[0.08em] uppercase font-medium px-3 py-1 rounded-full ${
              darkBackdrop
                ? 'glass-emerald-subtle text-[#D5AF76]'
                : 'glass-ivory text-[#172824]'
            }`}
          >
            {weight}
          </span>
        )}
      </div>
    );
  }

  if (flavour === 'vanilla' && !isCustomUploaded) {
    return (
      <div
        className={`relative w-full h-full overflow-hidden ${
          darkBackdrop ? 'bg-[#101C18]' : 'bg-[#EFECE5]'
        } ${className}`}
      >
        <img
          src={stageBg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-bottom select-none pointer-events-none"
        />
        {darkBackdrop && (
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1512]/50 via-transparent to-[#0B1512]/28 pointer-events-none" />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-x-[18%] top-[14%] bottom-[30%] jar-rim-glow opacity-75 pointer-events-none"
        />
        <div className={`absolute inset-x-0 ${rockTopBottomClass} flex items-end justify-center px-6`}>
          <div className="relative w-[50%] max-w-[198px]">
            <div
              aria-hidden="true"
              className={`absolute -bottom-1.5 inset-x-1 h-4 rounded-full blur-[4px] pointer-events-none ${
                darkBackdrop ? 'jar-contact-shadow' : 'jar-contact-shadow-ivory'
              }`}
            />
            <div
              aria-hidden="true"
              className={`absolute -bottom-3 -inset-x-3 h-6 rounded-full blur-[10px] opacity-65 pointer-events-none ${
                darkBackdrop ? 'jar-contact-shadow' : 'jar-contact-shadow-ivory'
              }`}
            />
            <div className="relative z-10 transition-transform duration-300 ease-out group-hover:-translate-y-1">
              <RealisticVanillaJar weight={weight} dark={darkBackdrop} />
            </div>
          </div>
        </div>
        <span
          className={`absolute bottom-3 inset-x-4 text-center text-[10px] tracking-[0.08em] uppercase ${
            darkBackdrop ? 'text-[#F5F4F0]/65' : 'text-[#3F413B]/75'
          }`}
        >
          Official photo via Admin upload
        </span>
      </div>
    );
  }

  // Chocolate (or custom admin-uploaded product image) resting physically atop the flat rock slab
  const isLargerPack = weight === '1 kg';
  return (
    <div
      className={`relative w-full h-full overflow-hidden ${
        darkBackdrop ? 'bg-[#101C18]' : 'bg-[#EFECE5]'
      } ${className}`}
    >
      <img
        src={stageBg}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-bottom select-none pointer-events-none"
      />
      {darkBackdrop && (
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1512]/50 via-transparent to-[#0B1512]/28 pointer-events-none" />
      )}
      {darkBackdrop && (
        <div
          aria-hidden="true"
          className="absolute inset-x-[12%] top-[12%] bottom-[26%] jar-rim-glow pointer-events-none"
        />
      )}

      <div className={`absolute inset-x-0 ${rockTopBottomClass} flex items-end justify-center px-6`}>
        <div
          className={`relative flex items-end justify-center transition-transform duration-300 ease-out group-hover:-translate-y-1 ${
            isLargerPack ? 'w-[57%] max-w-[235px]' : 'w-[53%] max-w-[216px]'
          }`}
        >
          <div
            aria-hidden="true"
            className={`absolute -bottom-1.5 inset-x-1 h-4 rounded-full blur-[4px] pointer-events-none ${
              darkBackdrop ? 'jar-contact-shadow' : 'jar-contact-shadow-ivory'
            }`}
          />
          <div
            aria-hidden="true"
            className={`absolute -bottom-3 -inset-x-4 h-6 rounded-full blur-[11px] opacity-70 pointer-events-none ${
              darkBackdrop ? 'jar-contact-shadow' : 'jar-contact-shadow-ivory'
            }`}
          />
          <img
            src={resolvedChocSrc}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`relative z-10 w-full h-auto object-contain drop-shadow-[0_14px_22px_rgba(12,20,16,0.34)] ${
              isCustomUploaded ? 'rounded-sm' : ''
            }`}
          />
        </div>
      </div>

      {showSizeTag && weight && (
        <span
          className={`absolute bottom-3 left-3 z-20 text-[11px] tracking-[0.08em] uppercase font-medium px-3 py-1 rounded-full ${
            darkBackdrop
              ? 'glass-emerald-subtle text-[#D5AF76]'
              : 'glass-ivory text-[#172824]'
          }`}
        >
          {weight}
        </span>
      )}
    </div>
  );
};

/**
 * Photorealistically shaded 3D cylindrical companion jar for Vanilla
 * (until client uploads official Vanilla photography via Admin Portal).
 * Preserves brand honesty: no fabricated mascots, labels, or nutrition values.
 */
export const RealisticVanillaJar: React.FC<{ weight?: string; dark?: boolean }> = ({
  weight,
  dark = false,
}) => {
  return (
    <div className="w-full flex flex-col items-center select-none drop-shadow-[0_18px_28px_rgba(10,18,14,0.38)]">
      {/* Matte ribbed lid with realistic cylindrical shading & vertical striations */}
      <div
        className={`relative w-[78%] h-6 sm:h-7 rounded-t-[6px] rounded-b-[2px] border overflow-hidden ${
          dark ? 'border-white/15' : 'border-black/40'
        }`}
        style={{
          background:
            'linear-gradient(90deg, #0D1110 0%, #242A28 18%, #3B423F 30%, #191E1D 58%, #0E1211 84%, #1C2220 100%)',
        }}
      >
        <div className="absolute inset-0 lid-striations opacity-75" />
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-b from-white/25 to-transparent" />
      </div>

      {/* Glossy black jar shoulder with realistic specular rim reflection */}
      <div
        className="relative w-[96%] h-5 sm:h-6 rounded-t-[18px] overflow-hidden"
        style={{
          background:
            'linear-gradient(90deg, #070A09 0%, #1B201E 17%, #4A514E 28%, #141917 48%, #060908 78%, #1C2220 100%)',
        }}
      >
        <div className="absolute top-1 left-[14%] w-[24%] h-1.5 rounded-full bg-white/30 blur-[1.5px]" />
        <div className="absolute bottom-0 inset-x-0 h-px bg-[#D5AF76]/45" />
      </div>

      {/* Cylindrical porcelain-ivory body with wraparound lighting */}
      <div
        className="relative w-full aspect-[4/3.65] flex flex-col items-center justify-between px-3 py-4 text-center overflow-hidden border-x border-black/10"
        style={{
          background:
            'linear-gradient(90deg, #CBC6B8 0%, #ECE8DE 16%, #FFFFFF 31%, #F5F2EA 54%, #DDD8CC 82%, #BEB9AA 100%)',
        }}
      >
        <div className="w-full flex flex-col items-center gap-0.5">
          <span className="text-[8px] sm:text-[9px] tracking-[0.26em] uppercase text-[#172824]/70 font-medium">
            GNIZZY
          </span>
          <div className="w-10 h-px bg-[#D5AF76]" />
        </div>

        <div className="space-y-0.5">
          <p className="font-serif text-[20px] sm:text-[24px] font-semibold tracking-[0.03em] leading-none text-[#172824]">
            Vanilla
          </p>
          <p className="text-[8px] sm:text-[9px] tracking-[0.16em] uppercase text-[#326D63] font-medium">
            Plant Protein
          </p>
        </div>

        <div className="w-full border-t border-[#172824]/12 pt-1.5 flex items-center justify-center gap-1.5 text-[9px] sm:text-[10px] font-price font-medium text-[#172824]/80">
          <span>{weight || '450 g'}</span>
        </div>
      </div>

      {/* Rounded glossy black jar base */}
      <div
        className="relative w-[96%] h-5 sm:h-6 rounded-b-[18px] overflow-hidden"
        style={{
          background:
            'linear-gradient(90deg, #060908 0%, #1C211F 20%, #3E4542 32%, #111514 55%, #050807 82%, #181D1B 100%)',
        }}
      >
        <div className="absolute top-0 inset-x-0 h-px bg-white/25" />
      </div>
    </div>
  );
};

interface ApparelMediaProps {
  type: ApparelType;
  image?: string;
  alt: string;
  darkBackdrop?: boolean;
  className?: string;
}

/**
 * Renders the client's REAL attached Gym Upper Wear (image_a7b001b4.png) and
 * Gym Lower Wear (image_91e17628.png) photography inside refined editorial frames.
 */
export const ApparelMedia: React.FC<ApparelMediaProps> = ({
  type,
  image,
  alt,
  darkBackdrop = false,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);
  const resolvedSrc =
    image && image.trim().length > 0
      ? image
      : type === 'upper_wear'
      ? ORIGINAL_UPPER_WEAR_PATH
      : ORIGINAL_LOWER_WEAR_PATH;

  if (failed) {
    return (
      <div
        className={`w-full h-full flex items-center justify-center p-4 text-xs uppercase tracking-[0.1em] ${
          darkBackdrop ? 'bg-[#172824] text-[#D5AF76]' : 'stone-stage text-[#20372F]'
        } ${className}`}
      >
        {type === 'upper_wear' ? 'Gym Upper Wear' : 'Gym Lower Wear'}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex items-center justify-center ${
        type === 'upper_wear' ? 'bg-[#9C9D9F]' : 'bg-[#202322]'
      } ${className}`}
    >
      <img
        src={resolvedSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04] ${
          type === 'upper_wear'
            ? 'object-cover object-center'
            : 'object-cover object-[50%_28%]'
        }`}
      />
      {/* Subtle cinematic vignette matching dark luxury aesthetic */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none ${
          darkBackdrop
            ? 'bg-gradient-to-t from-[#0D1815]/55 via-transparent to-[#0D1815]/18'
            : 'bg-gradient-to-t from-[#172824]/18 via-transparent to-transparent'
        }`}
      />
    </div>
  );
};

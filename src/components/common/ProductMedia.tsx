import React, { useState } from 'react';
import { ORIGINAL_CHOCOLATE_JAR_PATH } from '../../data/seedData';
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
 * Composites the exact untouched original GNIZZY Chocolate jar cutout onto
 * cinematic travertine / mossy dark basalt rock stages with realistic dual-layer
 * contact shadows and volumetric rim glow.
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

  // Prefer the clean transparent cutout for the default original Chocolate photo
  const isCustomUploaded =
    image && image !== ORIGINAL_CHOCOLATE_JAR_PATH && image.trim().length > 0;
  const resolvedChocSrc = isCustomUploaded ? image : imgError ? ORIGINAL_CHOCOLATE_JAR_PATH : CHOC_CUTOUT_PATH;
  const stageBg = darkBackdrop ? EMERALD_ROCK_BG : IVORY_ROCK_BG;

  if (flavour === 'dual-combo') {
    return (
      <div className={`relative w-full h-full overflow-hidden ${darkBackdrop ? 'bg-[#13211D]' : 'bg-[#EFECE5]'} ${className}`}>
        <img
          src={stageBg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-bottom select-none pointer-events-none"
        />
        {darkBackdrop && (
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1815]/55 via-transparent to-[#0D1815]/30 pointer-events-none" />
        )}
        {/* Volumetric golden rim light behind jars */}
        <div
          aria-hidden="true"
          className="absolute inset-x-[15%] top-[16%] bottom-[22%] jar-rim-glow pointer-events-none"
        />

        {/* Jars anchored physically atop the rock pedestal */}
        <div className="absolute inset-x-0 bottom-[21%] sm:bottom-[22%] flex items-end justify-center px-4">
          <div className="relative flex items-end justify-center w-full max-w-[340px]">
            {/* Contact shadow strip along stone top */}
            <div
              aria-hidden="true"
              className={`absolute -bottom-2 left-[10%] right-[10%] h-5 rounded-full blur-[5px] pointer-events-none ${
                darkBackdrop ? 'jar-contact-shadow' : 'jar-contact-shadow-ivory'
              }`}
            />
            <div className="relative z-10 w-[56%] flex items-end justify-center -mr-5">
              <img
                src={resolvedChocSrc}
                alt={`${alt} — Chocolate jar`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-auto max-h-[250px] object-contain drop-shadow-[0_14px_22px_rgba(0,0,0,0.34)] transition-transform duration-300 ease-out group-hover:-translate-y-0.5"
              />
            </div>
            <div className="relative z-0 w-[44%] mb-[2px]">
              <VanillaEditorialVessel
                label="VANILLA"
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
      <div className={`relative w-full h-full overflow-hidden ${darkBackdrop ? 'bg-[#13211D]' : 'bg-[#EFECE5]'} ${className}`}>
        <img
          src={stageBg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-bottom select-none pointer-events-none"
        />
        {darkBackdrop && (
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D1815]/55 via-transparent to-[#0D1815]/30 pointer-events-none" />
        )}
        <div className="absolute inset-x-0 bottom-[21%] sm:bottom-[22%] flex items-end justify-center px-6">
          <div className="relative w-[52%] max-w-[195px]">
            <div
              aria-hidden="true"
              className={`absolute -bottom-2 inset-x-2 h-4 rounded-full blur-[4px] pointer-events-none ${
                darkBackdrop ? 'jar-contact-shadow' : 'jar-contact-shadow-ivory'
              }`}
            />
            <div className="relative z-10 transition-transform duration-300 ease-out group-hover:-translate-y-0.5">
              <VanillaEditorialVessel label="VANILLA" weight={weight} dark={darkBackdrop} />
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

  // Chocolate (or uploaded custom product image) resting physically on the rock pedestal
  const isLargerPack = weight === '1 kg';
  return (
    <div className={`relative w-full h-full overflow-hidden ${darkBackdrop ? 'bg-[#13211D]' : 'bg-[#EFECE5]'} ${className}`}>
      <img
        src={stageBg}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-bottom select-none pointer-events-none"
      />
      {darkBackdrop && (
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D1815]/50 via-transparent to-[#0D1815]/28 pointer-events-none" />
      )}
      {darkBackdrop && (
        <div
          aria-hidden="true"
          className="absolute inset-x-[12%] top-[14%] bottom-[24%] jar-rim-glow pointer-events-none"
        />
      )}

      <div className="absolute inset-x-0 bottom-[21%] sm:bottom-[22%] flex items-end justify-center px-6">
        <div
          className={`relative flex items-end justify-center transition-transform duration-300 ease-out group-hover:-translate-y-1 ${
            isLargerPack ? 'w-[58%] max-w-[245px]' : 'w-[54%] max-w-[225px]'
          }`}
        >
          {/* Tight ambient-occlusion + wide soft contact shadow onto the rock slab */}
          <div
            aria-hidden="true"
            className={`absolute -bottom-1.5 inset-x-1 h-4 rounded-full blur-[4px] pointer-events-none ${
              darkBackdrop ? 'jar-contact-shadow' : 'jar-contact-shadow-ivory'
            }`}
          />
          <div
            aria-hidden="true"
            className={`absolute -bottom-3 -inset-x-4 h-6 rounded-full blur-[10px] opacity-65 pointer-events-none ${
              darkBackdrop ? 'jar-contact-shadow' : 'jar-contact-shadow-ivory'
            }`}
          />
          <img
            src={resolvedChocSrc}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`relative z-10 w-full h-auto object-contain drop-shadow-[0_14px_22px_rgba(12,20,16,0.3)] ${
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

const VanillaEditorialVessel: React.FC<{ label: string; weight?: string; dark?: boolean }> = ({
  label,
  weight,
  dark = false,
}) => {
  return (
    <div className="w-full flex flex-col items-center select-none drop-shadow-[0_16px_26px_rgba(12,20,16,0.3)]">
      {/* Matte ribbed cap */}
      <div
        className={`w-[76%] h-4 rounded-t-sm border ${
          dark ? 'bg-[#101C18] border-[#D5AF76]/35' : 'bg-[#1A2D28] border-[#101C18]'
        }`}
      />
      <div className="w-[70%] h-1.5 bg-[#0D1714]" />
      {/* Jar body */}
      <div
        className={`w-full aspect-[4/4.35] rounded-md border flex flex-col items-center justify-between px-3 py-4 text-center ${
          dark
            ? 'bg-gradient-to-br from-[#F7F6F2] via-[#ECEAE2] to-[#DAD6CB] border-[#D5AF76]/45 text-[#172824]'
            : 'bg-gradient-to-br from-[#FFFFFF] via-[#F5F4F0] to-[#E3DFD4] border-[#CBC8BE] text-[#172824]'
        }`}
      >
        <span className="text-[9px] tracking-[0.22em] uppercase opacity-65">GNIZZY</span>
        <div className="space-y-1">
          <div className="w-8 h-px bg-[#D5AF76] mx-auto" />
          <p className="font-serif text-lg sm:text-xl font-semibold tracking-[0.04em] leading-none pt-1">
            {label === 'VANILLA' ? 'Vanilla' : 'Chocolate'}
          </p>
          <p className="text-[9px] tracking-[0.14em] uppercase opacity-60">Plant Protein</p>
        </div>
        <div className="text-[10px] font-price font-medium tracking-[0.04em] opacity-75">
          {weight || '450 g / 1 kg'}
        </div>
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

export const ApparelMedia: React.FC<ApparelMediaProps> = ({
  type,
  image,
  alt,
  darkBackdrop = false,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (image && !failed) {
    return (
      <div
        className={`w-full h-full flex items-center justify-center overflow-hidden ${
          darkBackdrop ? 'stone-stage-dark' : 'stone-stage'
        } ${className}`}
      >
        <img
          src={image}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-contain p-3"
        />
      </div>
    );
  }

  const stroke = darkBackdrop ? '#D5AF76' : '#20372F';
  const fill = darkBackdrop ? 'rgba(213,175,118,0.1)' : 'rgba(32,55,47,0.06)';

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center gap-2 p-4 ${
        darkBackdrop
          ? 'bg-gradient-to-br from-[#20372F]/90 to-[#111E1A]/95 text-[#F5F4F0]'
          : 'stone-stage text-[#20372F]'
      } ${className}`}
    >
      {type === 'upper_wear' ? (
        <svg viewBox="0 0 120 120" className="w-[58%] max-w-[116px] h-auto" fill="none" aria-hidden="true">
          <path
            d="M38 22L18 36L28 54L38 48V98H82V48L92 54L102 36L82 22C77 30 69 34 60 34C51 34 43 30 38 22Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path d="M46 25C50 32 70 32 74 25" stroke={stroke} strokeWidth="1.5" />
          <text
            x="60"
            y="64"
            textAnchor="middle"
            fontSize="9"
            letterSpacing="2.4"
            fill={stroke}
            fontFamily="Cormorant Garamond, serif"
            fontWeight="600"
          >
            GNIZZY
          </text>
        </svg>
      ) : (
        <svg viewBox="0 0 120 120" className="w-[54%] max-w-[104px] h-auto" fill="none" aria-hidden="true">
          <path
            d="M36 20H84L90 100H66L60 54L54 100H30L36 20Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <line x1="36" y1="30" x2="84" y2="30" stroke={stroke} strokeWidth="1.5" />
          <path d="M56 30V40M64 30V40" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )}
      <span
        className={`text-[10px] tracking-[0.14em] uppercase text-center ${
          darkBackdrop ? 'text-[#D5AF76]/90' : 'text-[#20372F]/70'
        }`}
      >
        {type === 'upper_wear' ? 'Gym Upper Wear' : 'Gym Lower Wear'}
      </span>
    </div>
  );
};

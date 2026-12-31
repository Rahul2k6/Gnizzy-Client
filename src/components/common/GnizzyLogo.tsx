import React, { useState } from 'react';
import { ORIGINAL_LOGO_PATH } from '../../data/seedData';

interface GnizzyLogoProps {
  /** Use 'matte-white' on dark green (#172824 / #20372F) surfaces for the requested matte polished white treatment. */
  variant?: 'matte-white' | 'original';
  className?: string;
  heightClass?: string;
  alt?: string;
}

/**
 * Renders the exact client-supplied original GNIZZY logo PNG without redrawing or modifying it.
 */
export const GnizzyLogo: React.FC<GnizzyLogoProps> = ({
  variant = 'matte-white',
  className = '',
  heightClass = 'h-9',
  alt = 'GNIZZY Premium Protein',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={`font-serif text-2xl tracking-[0.14em] font-semibold uppercase whitespace-nowrap ${
          variant === 'matte-white' ? 'text-[#F5F4F0]/95' : 'text-[#20372F]'
        } ${className}`}
      >
        GNIZZY
      </span>
    );
  }

  return (
    <img
      src={ORIGINAL_LOGO_PATH}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-auto object-contain select-none shrink-0 ${heightClass} ${
        variant === 'matte-white' ? 'gnizzy-logo-matte-white' : ''
      } ${className}`}
    />
  );
};

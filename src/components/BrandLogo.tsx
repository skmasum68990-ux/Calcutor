import React from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 36, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Masum Calculator লোগো"
    >
      <defs>
        <linearGradient id="mcBrandBg" x1="0" y1="0" x2="0" y2="512" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#148050" />
          <stop offset="100%" stopColor="#09472C" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="116" fill="url(#mcBrandBg)" />
      <rect
        x="26"
        y="26"
        width="460"
        height="460"
        rx="94"
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="6"
      />
      <rect x="86" y="86" width="340" height="230" rx="44" fill="#FFFFFF" />
      <path
        d="M148 258V148H186L256 218L326 148H364V258H322V198L256 264L190 198V258H148Z"
        fill="#0D633E"
      />
      <rect x="86" y="344" width="98" height="82" rx="22" fill="#E3F2E9" />
      <rect x="115" y="378" width="40" height="14" rx="7" fill="#0D633E" />
      <rect x="128" y="365" width="14" height="40" rx="7" fill="#0D633E" />
      <rect x="207" y="344" width="98" height="82" rx="22" fill="#E3F2E9" />
      <rect x="236" y="378" width="40" height="14" rx="7" fill="#0D633E" />
      <rect x="328" y="344" width="98" height="82" rx="22" fill="#9CE0B8" />
      <rect x="357" y="369" width="40" height="13" rx="6.5" fill="#09472C" />
      <rect x="357" y="390" width="40" height="13" rx="6.5" fill="#09472C" />
    </svg>
  );
};

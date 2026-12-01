import React from 'react';

/**
 * Sacred Pratham Brand Crest (Ganeshji-Trunk + Tilak + 'P' Monogram).
 */
export const PrathamLogo: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <div
    style={{ width: size, height: size }}
    draggable={false}
    className="pointer-events-none flex shrink-0 select-none items-center justify-center rounded-lg border-2 border-[#FF6B00] bg-white shadow-xs"
  >
    <svg
      viewBox="0 0 40 40"
      className="pointer-events-none h-[82%] w-[82%] select-none"
      aria-label="Pratham Logo"
      role="img"
    >
      <path
        d="M 12,28 C 7,22 8,11 20,8 C 30,8 33,14 31,21 C 29,27 24,28 24,33 C 24,36 27,37 29,35 C 31,33 30,30 27,30"
        stroke="#FFB300"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M 27,15 C 30,14 32,16 31,18 M 29,17 C 32,18 31,21 28,21"
        stroke="#FFB300"
        strokeWidth="1.4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 20,3 C 17.5,7 17.5,10 20,11 C 22.5,10 22.5,7 20,3 Z"
        fill="#D32F2F"
      />
      <text
        x="12.5"
        y="29"
        fontSize="21"
        fontWeight="800"
        fill="#FF6B00"
        fontFamily="Segoe UI, system-ui, sans-serif"
      >
        P
      </text>
    </svg>
  </div>
);

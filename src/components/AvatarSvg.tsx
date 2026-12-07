import React from 'react';
import { AvatarConfig, StudentStatus } from '../types';

interface AvatarSvgProps {
  avatar: AvatarConfig;
  status?: StudentStatus;
  size?: number;
  className?: string;
}

export const AvatarSvg: React.FC<AvatarSvgProps> = ({
  avatar,
  status = 'focus',
  size = 56,
  className = '',
}) => {
  const { skinTone, hairColor, hairStyle, outfitColor, glasses, accessory } = avatar;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Back hair for long/curly/hijab */}
      {hairStyle === 'long' && (
        <path
          d="M17 26C17 16 23 11 32 11C41 11 47 16 47 26V44C47 47 44 48 41 48H23C20 48 17 47 17 44V26Z"
          fill={hairColor}
        />
      )}
      {hairStyle === 'curly' && (
        <g fill={hairColor}>
          <circle cx="19" cy="24" r="6" />
          <circle cx="45" cy="24" r="6" />
          <circle cx="22" cy="16" r="6.5" />
          <circle cx="32" cy="13" r="7" />
          <circle cx="42" cy="16" r="6.5" />
          <circle cx="18" cy="32" r="5" />
          <circle cx="46" cy="32" r="5" />
        </g>
      )}
      {hairStyle === 'bun' && (
        <circle cx="32" cy="10" r="6.5" fill={hairColor} />
      )}
      {hairStyle === 'hijab' && (
        <path
          d="M15 28C15 15.5 22.5 10 32 10C41.5 10 49 15.5 49 28V48C49 52 44 55 32 55C20 55 15 52 15 48V28Z"
          fill={outfitColor}
          opacity="0.92"
        />
      )}

      {/* Shoulders / Hoodie */}
      <path
        d="M13 60C13 48.5 21 43 32 43C43 43 51 48.5 51 60V64H13V60Z"
        fill={outfitColor}
      />
      {/* Hoodie collar detail */}
      <path
        d="M25 44C27 48 37 48 39 44"
        stroke="rgba(0,0,0,0.22)"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Optional Scarf */}
      {accessory === 'scarf' && (
        <g>
          <rect x="21" y="42" width="22" height="6" rx="3" fill="#d97706" />
          <rect x="35" y="46" width="5" height="10" rx="2.5" fill="#b45309" />
        </g>
      )}

      {/* Neck */}
      <rect x="28" y="38" width="8" height="7" rx="3" fill={skinTone} />

      {/* Ears */}
      {hairStyle !== 'hijab' && (
        <>
          <circle cx="19.5" cy="29" r="3" fill={skinTone} />
          <circle cx="44.5" cy="29" r="3" fill={skinTone} />
        </>
      )}

      {/* Head */}
      <rect x="20" y="16" width="24" height="25" rx="11" fill={skinTone} />

      {/* Hair front */}
      {hairStyle === 'short' && (
        <path
          d="M19.5 25C19.5 16.5 24.8 12.5 32 12.5C39.2 12.5 44.5 16.5 44.5 25C42 21 38 19.5 32 19.5C26 19.5 22 21 19.5 25Z"
          fill={hairColor}
        />
      )}
      {(hairStyle === 'long' || hairStyle === 'bun') && (
        <path
          d="M19.5 26C19.5 16 25 12.5 32 12.5C39 12.5 44.5 16 44.5 26C41.5 21 37.5 19.5 32 19.5C26.5 19.5 22.5 21 19.5 26Z"
          fill={hairColor}
        />
      )}
      {hairStyle === 'curly' && (
        <path
          d="M20 22C22 17 27 15 32 15C37 15 42 17 44 22C40 19.5 36 18.8 32 18.8C28 18.8 24 19.5 20 22Z"
          fill={hairColor}
        />
      )}
      {hairStyle === 'beanie' && (
        <g>
          <path
            d="M18.5 24C18.5 15 24.5 10.5 32 10.5C39.5 10.5 45.5 15 45.5 24H18.5Z"
            fill="#1e3a5f"
          />
          <rect x="17.5" y="21" width="29" height="5" rx="2.5" fill="#2b5282" />
          <circle cx="32" cy="9.5" r="3" fill="#e2e8f0" />
        </g>
      )}
      {hairStyle === 'hijab' && (
        <path
          d="M18.5 28C18.5 18 24 13.5 32 13.5C40 13.5 45.5 18 45.5 28C45.5 38 41 43 32 43C23 43 18.5 38 18.5 28Z"
          stroke={outfitColor}
          strokeWidth="4.5"
          fill="none"
        />
      )}

      {/* Eyes */}
      <circle cx="27" cy="28.5" r="1.8" fill="#1e1b18" />
      <circle cx="37" cy="28.5" r="1.8" fill="#1e1b18" />
      <circle cx="27.5" cy="28" r="0.55" fill="#ffffff" />
      <circle cx="37.5" cy="28" r="0.55" fill="#ffffff" />

      {/* Cheeks */}
      <circle cx="23.8" cy="32" r="2" fill="#f472b6" opacity="0.22" />
      <circle cx="40.2" cy="32" r="2" fill="#f472b6" opacity="0.22" />

      {/* Mouth: focused gentle smile vs happy break smile */}
      {status === 'break' ? (
        <path
          d="M28.5 34C29.8 36 34.2 36 35.5 34"
          stroke="#7c4a3a"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M29.5 34.5C31 35.5 33 35.5 34.5 34.5"
          stroke="#7c4a3a"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}

      {/* Glasses */}
      {glasses && (
        <g stroke="#292524" strokeWidth="1.5" fill="rgba(255,255,255,0.16)">
          <rect x="22.5" y="25.5" width="8" height="6" rx="2" />
          <rect x="33.5" y="25.5" width="8" height="6" rx="2" />
          <line x1="30.5" y1="28.5" x2="33.5" y2="28.5" />
        </g>
      )}

      {/* Headphones */}
      {accessory === 'headphones' && (
        <g>
          <path
            d="M17.5 29C17.5 17 23.5 11.5 32 11.5C40.5 11.5 46.5 17 46.5 29"
            stroke="#334155"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />
          <rect x="15" y="25" width="4.5" height="9" rx="2.2" fill="#0f172a" />
          <rect x="44.5" y="25" width="4.5" height="9" rx="2.2" fill="#0f172a" />
          <rect x="16" y="27" width="1.5" height="5" rx="0.7" fill="#34d399" />
          <rect x="46.5" y="27" width="1.5" height="5" rx="0.7" fill="#34d399" />
        </g>
      )}
    </svg>
  );
};

export const KettuBotSvg: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Arctic Fox Tail */}
    <path
      d="M44 48C53 46 56 39 53 33C49 36 45 40 42 44"
      fill="#e2e8f0"
      stroke="#cbd5e1"
      strokeWidth="1.5"
    />
    {/* Body / Green Tellus Vest */}
    <path d="M18 58C18 46 24 41 32 41C40 41 46 46 46 58V62H18V58Z" fill="#059669" />
    {/* Lanyard badge */}
    <path d="M27 42L32 51L37 42" stroke="#fef3c7" strokeWidth="1.6" />
    <rect x="29.5" y="50" width="5" height="6" rx="1" fill="#fef3c7" />
    {/* Fox Ears */}
    <path d="M19 25L17 11L28 19Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
    <path d="M20.5 22L19.5 14.5L25.5 19Z" fill="#fda4af" opacity="0.6" />
    <path d="M45 25L47 11L36 19Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
    <path d="M43.5 22L44.5 14.5L38.5 19Z" fill="#fda4af" opacity="0.6" />
    {/* Fox Head */}
    <ellipse cx="32" cy="29" rx="14" ry="12" fill="#f8fafc" />
    {/* Cheek tufts */}
    <path d="M18 30C19 35 24 39 32 40C40 39 45 35 46 30" fill="#f1f5f9" />
    {/* Eyes */}
    <circle cx="26.5" cy="28" r="2" fill="#0f172a" />
    <circle cx="37.5" cy="28" r="2" fill="#0f172a" />
    <circle cx="27.2" cy="27.3" r="0.65" fill="#ffffff" />
    <circle cx="38.2" cy="27.3" r="0.65" fill="#ffffff" />
    {/* Nose */}
    <ellipse cx="32" cy="33" rx="2.4" ry="1.8" fill="#1e293b" />
    <path d="M29.5 35.5C30.8 36.8 33.2 36.8 34.5 35.5" stroke="#475569" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

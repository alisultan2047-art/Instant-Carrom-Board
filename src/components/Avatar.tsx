/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export interface AvatarOption {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export const AVATAR_LIST: AvatarOption[] = [
  { id: 'glasses_boy', name: 'Glasses Boy', icon: '👓', description: 'Smart & focused player' },
  { id: 'hat_man', name: 'Man in Hat', icon: '🎩', description: 'Classic dapper master' },
  { id: 'elle', name: 'Elle', icon: '👩‍🦰', description: 'Sharp & tactical striker' },
  { id: 'jerry', name: 'Jerry', icon: '👦', description: 'Calm & precise shotmaker' },
  { id: 'beard_man', name: 'Bearded Guy', icon: '🧔', description: 'Cool shades & master aim' },
  { id: 'gamer_boy', name: 'Gamer Boy', icon: '🎧', description: 'Esports headset enthusiast' },
  { id: 'curly_girl', name: 'Curly Girl', icon: '👩‍🦱', description: 'Energetic & creative player' },
  { id: 'gentleman', name: 'Gentleman', icon: '👔', description: 'Elegant bowtie professional' },
  { id: 'sports_cap', name: 'Sports Cap', icon: '🧢', description: 'Trick shot specialist' },
  { id: 'queen_crown', name: 'Carrom Queen', icon: '👑', description: 'Board master & Queen expert' },
  { id: 'cyber_visor', name: 'Cyber Visor', icon: '🕶️', description: 'Futuristic visualizer' },
  { id: 'robot_ai', name: 'AI Bot', icon: '🤖', description: 'Computer calculation engine' },
];

interface AvatarProps {
  avatarId: string;
  className?: string;
  showGoldBorder?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({ avatarId, className = 'w-full h-full', showGoldBorder = false }) => {
  const borderMarkup = showGoldBorder ? (
    <circle cx="50" cy="50" r="48" fill="none" stroke="#d4af37" strokeWidth="3" />
  ) : null;

  switch (avatarId) {
    case 'glasses_boy':
      return (
        <svg viewBox="0 0 100 100" className={`${className} bg-[#0F172A]`}>
          {/* Glasses Boy Avatar */}
          {/* Hair back */}
          <path d="M25,38 C25,20 38,10 50,10 C62,10 75,20 75,38 L75,50 L25,50 Z" fill="#1E1005" />
          {/* Face */}
          <circle cx="50" cy="46" r="23" fill="#F3C89B" />
          {/* Ears */}
          <circle cx="26" cy="46" r="5" fill="#E8B785" />
          <circle cx="74" cy="46" r="5" fill="#E8B785" />
          {/* Spiky cool hair front */}
          <path d="M25,32 Q32,15 42,22 Q50,12 58,22 Q68,15 75,32 Q65,26 50,28 Q35,26 25,32 Z" fill="#2B1810" />
          {/* Eyebrows */}
          <path d="M34,36 Q40,33 46,36" fill="none" stroke="#2B1810" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M54,36 Q60,33 66,36" fill="none" stroke="#2B1810" strokeWidth="2.5" strokeLinecap="round" />
          {/* Eyes behind glasses */}
          <circle cx="40" cy="43" r="3" fill="#1E293B" />
          <circle cx="60" cy="43" r="3" fill="#1E293B" />
          <circle cx="41" cy="42" r="1" fill="#FFFFFF" />
          <circle cx="61" cy="42" r="1" fill="#FFFFFF" />
          {/* GLASSES (Distinctive Feature!) */}
          {/* Left Frame */}
          <rect x="31" y="37" width="18" height="13" rx="4" fill="rgba(224, 242, 254, 0.25)" stroke="#0F172A" strokeWidth="3" />
          {/* Right Frame */}
          <rect x="51" y="37" width="18" height="13" rx="4" fill="rgba(224, 242, 254, 0.25)" stroke="#0F172A" strokeWidth="3" />
          {/* Glasses Bridge */}
          <path d="M49,42 L51,42" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />
          {/* Glasses Glare line */}
          <path d="M33,39 L41,47" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
          <path d="M53,39 L61,47" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
          {/* Nose */}
          <path d="M50,47 L48,51 L50,52" fill="none" stroke="#D99B6A" strokeWidth="2" strokeLinecap="round" />
          {/* Smile */}
          <path d="M42,57 Q50,64 58,57" fill="none" stroke="#8B3A2B" strokeWidth="2.5" strokeLinecap="round" />
          {/* Clothes (Cool Blue Jacket) */}
          <path d="M15,92 C15,72 30,66 50,66 C70,66 85,72 85,92 Z" fill="#2563EB" />
          <path d="M40,66 L50,78 L60,66 Z" fill="#38BDF8" />
          {borderMarkup}
        </svg>
      );

    case 'hat_man':
      return (
        <svg viewBox="0 0 100 100" className={`${className} bg-[#1C1917]`}>
          {/* Man Wearing Hat Avatar */}
          {/* Body / Suit */}
          <path d="M15,95 C15,75 30,68 50,68 C70,68 85,75 85,95 Z" fill="#292524" />
          <path d="M42,68 L50,85 L58,68 Z" fill="#F8FAFC" />
          <polygon points="50,74 47,90 50,92 53,90" fill="#DC2626" /> {/* Red Tie */}
          <path d="M22,78 L38,68 L42,95 L18,95 Z" fill="#1C1917" />
          <path d="M78,78 L62,68 L58,95 L82,95 Z" fill="#1C1917" />
          
          {/* Face */}
          <circle cx="50" cy="50" r="22" fill="#E0A96D" />
          {/* Mustache (Dapper Style) */}
          <path d="M38,58 Q45,55 50,58 Q55,55 62,58 Q55,64 50,60 Q45,64 38,58 Z" fill="#1C1917" />
          {/* Eyes in shadow */}
          <ellipse cx="40" cy="46" rx="2.5" ry="1.5" fill="#1C1917" />
          <ellipse cx="60" cy="46" rx="2.5" ry="1.5" fill="#1C1917" />
          {/* Smile under mustache */}
          <path d="M45,63 Q50,66 55,63" fill="none" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />

          {/* MAN'S HAT (Distinctive Fedora / Trilby Hat!) */}
          {/* Hat Crown */}
          <path d="M30,36 C30,18 36,12 50,12 C64,12 70,18 70,36 Z" fill="#44403C" />
          {/* Crown Dent */}
          <path d="M42,13 C46,18 54,18 58,13" fill="none" stroke="#292524" strokeWidth="3" />
          {/* Hat Ribbon / Band */}
          <path d="M29,32 L71,32 L70,37 L30,37 Z" fill="#D97706" />
          <circle cx="62" cy="34.5" r="2.5" fill="#F59E0B" />
          {/* Hat Brim Curved */}
          <path d="M12,38 C28,32 72,32 88,38 C80,43 20,43 12,38 Z" fill="#292524" stroke="#1C1917" strokeWidth="1" />
          <path d="M14,39 C30,34 70,34 86,39" fill="none" stroke="#78716C" strokeWidth="1.5" />
          {borderMarkup}
        </svg>
      );

    case 'elle':
      return (
        <svg viewBox="0 0 100 100" className={`${className} bg-[#201d24]`}>
          <circle cx="50" cy="42" r="22" fill="#FF2D55" />
          <path d="M50,15 C40,15 32,22 32,32 C32,38 34,44 40,46 C42,42 45,38 50,38 C55,38 58,42 60,46 C66,44 68,38 68,32 C68,22 60,15 50,15 Z" fill="#15181E" />
          {/* Hoop Earring */}
          <circle cx="31" cy="44" r="4" fill="none" stroke="#FFD700" strokeWidth="2" />
          <path d="M15,90 C15,70 30,55 50,55 C70,55 85,70 85,90 Z" fill="#FF5E7E" />
          {borderMarkup}
        </svg>
      );

    case 'jerry':
      return (
        <svg viewBox="0 0 100 100" className={`${className} bg-[#1b221e]`}>
          <circle cx="50" cy="42" r="22" fill="#ffd700" />
          <path d="M50,15 C42,15 35,20 35,30 C35,36 40,42 45,45 C48,40 52,40 55,45 C60,42 65,36 65,30 C65,20 58,15 50,15 Z" fill="#15181E" />
          <path d="M15,90 C15,72 30,58 50,58 C70,58 85,72 85,90 Z" fill="#B8860B" />
          {borderMarkup}
        </svg>
      );

    case 'beard_man':
      return (
        <svg viewBox="0 0 100 100" className={`${className} bg-[#17181C]`}>
          {/* Body */}
          <path d="M15,95 C15,74 30,65 50,65 C70,65 85,74 85,95 Z" fill="#374151" />
          {/* Face */}
          <circle cx="50" cy="45" r="22" fill="#D97706" />
          {/* Hair */}
          <path d="M28,38 C28,18 38,12 50,12 C62,12 72,18 72,38 C62,30 38,30 28,38 Z" fill="#1F2937" />
          {/* Sunglasses */}
          <rect x="32" y="38" width="16" height="10" rx="3" fill="#111827" stroke="#4B5563" strokeWidth="1.5" />
          <rect x="52" y="38" width="16" height="10" rx="3" fill="#111827" stroke="#4B5563" strokeWidth="1.5" />
          <line x1="48" y1="42" x2="52" y2="42" stroke="#4B5563" strokeWidth="2" />
          {/* Full Beard */}
          <path d="M28,48 C28,68 40,75 50,75 C60,75 72,68 72,48 C65,54 35,54 28,48 Z" fill="#111827" />
          <path d="M44,58 Q50,62 56,58" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
          {borderMarkup}
        </svg>
      );

    case 'gamer_boy':
      return (
        <svg viewBox="0 0 100 100" className={`${className} bg-[#090D16]`}>
          {/* Body */}
          <path d="M15,92 C15,72 30,65 50,65 C70,65 85,72 85,92 Z" fill="#4338CA" />
          {/* Face */}
          <circle cx="50" cy="46" r="21" fill="#FBCFE8" />
          {/* Anime Hair */}
          <path d="M25,36 Q32,18 50,18 Q68,18 75,36 Q62,26 50,30 Q38,26 25,36 Z" fill="#C084FC" />
          {/* Eyes */}
          <ellipse cx="40" cy="45" rx="3" ry="4" fill="#1E1B4B" />
          <ellipse cx="60" cy="45" rx="3" ry="4" fill="#1E1B4B" />
          <circle cx="41" cy="44" r="1" fill="#FFF" />
          <circle cx="61" cy="44" r="1" fill="#FFF" />
          {/* Headphones (Neon Cyan) */}
          <path d="M22,46 C22,24 35,16 50,16 C65,16 78,24 78,46" fill="none" stroke="#06B6D4" strokeWidth="5" />
          <rect x="18" y="38" width="10" height="18" rx="4" fill="#06B6D4" stroke="#22D3EE" strokeWidth="1.5" />
          <rect x="72" y="38" width="10" height="18" rx="4" fill="#06B6D4" stroke="#22D3EE" strokeWidth="1.5" />
          {/* Mic */}
          <path d="M22,50 Q24,62 38,62" fill="none" stroke="#22D3EE" strokeWidth="2" />
          <circle cx="39" cy="62" r="2.5" fill="#F43F5E" />
          {/* Smile */}
          <path d="M44,55 Q50,60 56,55" fill="none" stroke="#881337" strokeWidth="2" strokeLinecap="round" />
          {borderMarkup}
        </svg>
      );

    case 'curly_girl':
      return (
        <svg viewBox="0 0 100 100" className={`${className} bg-[#1F1429]`}>
          {/* Curly Hair background puffs */}
          <circle cx="30" cy="30" r="16" fill="#581C87" />
          <circle cx="70" cy="30" r="16" fill="#581C87" />
          <circle cx="24" cy="45" r="14" fill="#581C87" />
          <circle cx="76" cy="45" r="14" fill="#581C87" />
          <circle cx="50" cy="22" r="18" fill="#581C87" />
          {/* Face */}
          <circle cx="50" cy="48" r="21" fill="#A16207" />
          {/* Eyes */}
          <circle cx="41" cy="46" r="3" fill="#1E1B4B" />
          <circle cx="59" cy="46" r="3" fill="#1E1B4B" />
          {/* Headband */}
          <path d="M28,36 Q50,30 72,36" fill="none" stroke="#F43F5E" strokeWidth="4" />
          {/* Cheerful big smile */}
          <path d="M40,56 Q50,66 60,56 Z" fill="#FFFFFF" />
          <path d="M40,56 Q50,66 60,56" fill="none" stroke="#881337" strokeWidth="1.5" />
          {/* Clothes */}
          <path d="M15,92 C15,72 30,66 50,66 C70,66 85,72 85,92 Z" fill="#9333EA" />
          {borderMarkup}
        </svg>
      );

    case 'gentleman':
      return (
        <svg viewBox="0 0 100 100" className={`${className} bg-[#18181B]`}>
          {/* Suit */}
          <path d="M15,95 C15,72 30,65 50,65 C70,65 85,72 85,95 Z" fill="#09090B" />
          <path d="M42,65 L50,85 L58,65 Z" fill="#FFFFFF" />
          {/* Bowtie */}
          <polygon points="40,68 50,72 40,76" fill="#DC2626" />
          <polygon points="60,68 50,72 60,76" fill="#DC2626" />
          <circle cx="50" cy="72" r="2.5" fill="#B91C1C" />
          {/* Face */}
          <circle cx="50" cy="44" r="21" fill="#FDE047" opacity="0.9" />
          {/* Hair Sidepart */}
          <path d="M28,34 C28,18 40,14 50,14 C65,14 72,20 72,34 Q50,22 28,34 Z" fill="#27272A" />
          {/* Thin Gentleman Mustache */}
          <path d="M42,54 Q46,51 50,53 Q54,51 58,54" fill="none" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
          {/* Eyes */}
          <circle cx="40" cy="42" r="2.5" fill="#18181B" />
          <circle cx="60" cy="42" r="2.5" fill="#18181B" />
          {borderMarkup}
        </svg>
      );

    case 'sports_cap':
      return (
        <svg viewBox="0 0 100 100" className={`${className} bg-[#131C14]`}>
          {/* Hoodie */}
          <path d="M15,92 C15,70 30,64 50,64 C70,64 85,70 85,92 Z" fill="#047857" />
          {/* Face */}
          <circle cx="50" cy="46" r="22" fill="#FED7AA" />
          {/* Backward Cap Dome */}
          <path d="M28,40 C28,20 38,14 50,14 C62,14 72,20 72,40 Z" fill="#2563EB" />
          {/* Cap Visor pointing back */}
          <path d="M22,38 C14,35 12,42 28,42 Z" fill="#1D4ED8" />
          {/* Cap Adjustment strap in front */}
          <path d="M42,20 Q50,24 58,20" fill="none" stroke="#1E40AF" strokeWidth="2" />
          {/* Eyes & Smile */}
          <circle cx="40" cy="45" r="2.5" fill="#1E293B" />
          <circle cx="60" cy="45" r="2.5" fill="#1E293B" />
          <path d="M42,55 Q50,62 58,55" fill="none" stroke="#C2410C" strokeWidth="2.5" strokeLinecap="round" />
          {borderMarkup}
        </svg>
      );

    case 'queen_crown':
      return (
        <svg viewBox="0 0 100 100" className={`${className} bg-[#261313]`}>
          {/* Royal Dress */}
          <path d="M15,92 C15,70 30,62 50,62 C70,62 85,70 85,92 Z" fill="#9F1239" />
          {/* Face */}
          <circle cx="50" cy="48" r="21" fill="#FCE7F3" />
          {/* Long Hair */}
          <path d="M25,40 C22,60 26,75 32,80 C36,65 32,45 35,35 Z" fill="#451A03" />
          <path d="M75,40 C78,60 74,75 68,80 C64,65 68,45 65,35 Z" fill="#451A03" />
          {/* QUEEN CROWN */}
          <polygon points="28,28 34,16 42,24 50,12 58,24 66,16 72,28" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
          <rect x="28" y="28" width="44" height="6" fill="#D97706" />
          {/* Crown Jewels */}
          <circle cx="34" cy="20" r="2" fill="#E11D48" />
          <circle cx="50" cy="16" r="2.5" fill="#2563EB" />
          <circle cx="66" cy="20" r="2" fill="#E11D48" />
          {/* Eyes & Lipstick */}
          <circle cx="42" cy="46" r="2.5" fill="#1E1B4B" />
          <circle cx="58" cy="46" r="2.5" fill="#1E1B4B" />
          <path d="M44,56 Q50,61 56,56" fill="#E11D48" />
          {borderMarkup}
        </svg>
      );

    case 'cyber_visor':
      return (
        <svg viewBox="0 0 100 100" className={`${className} bg-[#0B1320]`}>
          {/* Cyber Armor Body */}
          <path d="M15,92 C15,70 30,64 50,64 C70,64 85,70 85,92 Z" fill="#0284C7" />
          <path d="M35,64 L50,82 L65,64 Z" fill="#38BDF8" />
          {/* Face */}
          <circle cx="50" cy="46" r="22" fill="#E2E8F0" />
          {/* Cyber visor glasses across eyes */}
          <polygon points="24,38 76,38 72,50 28,50" fill="#06B6D4" stroke="#67E8F9" strokeWidth="2" />
          <line x1="28" y1="44" x2="72" y2="44" stroke="#EC4899" strokeWidth="2" />
          <circle cx="50" cy="44" r="3" fill="#F43F5E" />
          {/* Head tech details */}
          <rect x="20" y="42" width="5" height="10" rx="1" fill="#38BDF8" />
          <rect x="75" y="42" width="5" height="10" rx="1" fill="#38BDF8" />
          {/* Mouth line */}
          <line x1="44" y1="58" x2="56" y2="58" stroke="#0F172A" strokeWidth="2" />
          {borderMarkup}
        </svg>
      );

    case 'robot_ai':
    default:
      return (
        <svg viewBox="0 0 100 100" className={`${className} bg-[#0F172A]`}>
          {/* Robot Body */}
          <path d="M20,90 C20,72 32,65 50,65 C68,65 80,72 80,90 Z" fill="#334155" />
          {/* Antenna */}
          <line x1="50" y1="20" x2="50" y2="10" stroke="#38BDF8" strokeWidth="3" />
          <circle cx="50" cy="8" r="4" fill="#06B6D4" className="animate-ping" />
          {/* Robot Head */}
          <rect x="28" y="20" width="44" height="40" rx="10" fill="#475569" stroke="#94A3B8" strokeWidth="2" />
          {/* Glowing Eyes */}
          <circle cx="40" cy="36" r="6" fill="#06B6D4" />
          <circle cx="60" cy="36" r="6" fill="#06B6D4" />
          <circle cx="40" cy="36" r="2" fill="#FFFFFF" />
          <circle cx="60" cy="36" r="2" fill="#FFFFFF" />
          {/* Mouth Grill */}
          <rect x="38" y="48" width="24" height="6" rx="3" fill="#0F172A" />
          <line x1="44" y1="48" x2="44" y2="54" stroke="#38BDF8" strokeWidth="1.5" />
          <line x1="50" y1="48" x2="50" y2="54" stroke="#38BDF8" strokeWidth="1.5" />
          <line x1="56" y1="48" x2="56" y2="54" stroke="#38BDF8" strokeWidth="1.5" />
          {borderMarkup}
        </svg>
      );
  }
};

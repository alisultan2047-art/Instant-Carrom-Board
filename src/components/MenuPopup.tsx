/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { carromAudio } from '../game/audio';
import { ProfileSelector } from './ProfileSelector';

interface MenuPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onRestart: () => void;
  p1Name?: string;
  p2Name?: string;
  p1Avatar?: string;
  p2Avatar?: string;
  onChangeP1Name?: (name: string) => void;
  onChangeP2Name?: (name: string) => void;
  onChangeP1Avatar?: (avatarId: string) => void;
  onChangeP2Avatar?: (avatarId: string) => void;
}

export const MenuPopup: React.FC<MenuPopupProps> = ({
  isOpen,
  onClose,
  onRestart,
  p1Name,
  p2Name,
  p1Avatar,
  p2Avatar,
  onChangeP1Name,
  onChangeP2Name,
  onChangeP1Avatar,
  onChangeP2Avatar,
}) => {
  const [isMuted, setIsMuted] = useState(carromAudio.getMuted());

  if (!isOpen) return null;

  const handleToggleMute = () => {
    const nextMute = carromAudio.toggleMute();
    setIsMuted(nextMute);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none animate-fade-in">
      <div className="w-full max-w-md bg-gradient-to-b from-[#1F2127] to-[#0A0B0E] border-2 border-amber-500 rounded-3xl overflow-hidden shadow-2xl">
        
        {/* Header */}
        <div className="bg-[#15181E] px-6 py-4 border-b border-amber-500/20 flex justify-between items-center">
          <span className="text-amber-500 font-sans font-bold tracking-wide flex items-center gap-2 text-sm md:text-base">
            ⚙️ MATCH OPTIONS
          </span>
          <button 
            onClick={onClose} 
            className="text-white/60 hover:text-white text-lg font-bold w-7 h-7 rounded-full bg-black/20 flex items-center justify-center"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col gap-5 overflow-y-auto max-h-[80vh]">
          
          {/* Controls Segment */}
          <div className="flex flex-col gap-3">
            <span className="text-amber-500/80 text-[10px] font-bold uppercase tracking-wider block">
              Quick Settings
            </span>
            
            {/* Sound Toggle */}
            <button
              onClick={handleToggleMute}
              className="flex items-center justify-between w-full p-4 rounded-2xl bg-black/20 border border-white/5 text-white hover:bg-black/40 transition-all duration-150 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{isMuted ? '🔇' : '🔊'}</span>
                <span className="font-sans font-semibold text-sm">Game Sound Effects</span>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${isMuted ? 'bg-red-950 text-red-400' : 'bg-amber-950 text-amber-400'}`}>
                {isMuted ? 'MUTED' : 'ENABLED'}
              </span>
            </button>

            {/* Restart Match */}
            <button
              onClick={() => {
                onRestart();
                onClose();
              }}
              className="flex items-center gap-3 w-full p-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 border-2 border-amber-400/40 text-black font-sans font-bold text-sm justify-center active:scale-98 transition-all duration-150 cursor-pointer shadow-md hover:from-amber-400 hover:to-amber-500"
            >
              🔄 RESTART CARROM MATCH
            </button>
          </div>

          {/* Player Profile & Avatar Selector (if handlers passed) */}
          {p1Name !== undefined &&
            p2Name !== undefined &&
            p1Avatar !== undefined &&
            p2Avatar !== undefined &&
            onChangeP1Name &&
            onChangeP2Name &&
            onChangeP1Avatar &&
            onChangeP2Avatar && (
              <ProfileSelector
                p1Name={p1Name}
                p2Name={p2Name}
                p1Avatar={p1Avatar}
                p2Avatar={p2Avatar}
                onChangeP1Name={onChangeP1Name}
                onChangeP2Name={onChangeP2Name}
                onChangeP1Avatar={onChangeP1Avatar}
                onChangeP2Avatar={onChangeP2Avatar}
              />
            )}

          {/* Carrom Rules Guide Sheet */}
          <div className="flex flex-col gap-2 bg-[#0F1116] p-4 rounded-2xl border border-white/5">
            <span className="text-amber-500 text-xs font-bold uppercase tracking-wider block border-b border-amber-500/10 pb-1">
              📜 CARROM MATCH RULES
            </span>
            
            <div className="text-white/70 text-xs space-y-2 leading-relaxed">
              <p>
                <strong className="text-white">1. Core Objective:</strong> Each player is assigned a specific coin color. Player 1 (Elle) shoots <strong className="text-amber-500">White</strong> coins. Player 2 (Jerry) shoots <strong className="text-neutral-400">Black</strong> coins. Pocket all of your assigned coins to secure a win!
              </p>
              <p>
                <strong className="text-white">2. Turn Continuing:</strong> If you pocket your own coin, you retain your turn and shoot again. Otherwise, the turn passes.
              </p>
              <p>
                <strong className="text-white">3. Red Queen Rule:</strong> You can pocket the Queen (red coin) at any time. However, you <strong className="text-amber-400">must cover</strong> it by pocketing one of your own coins on the <em className="underline">immediate next strike</em>. If you fail, the Queen is returned to the center board!
              </p>
              <p>
                <strong className="text-white">4. Striker Fouls:</strong> If your striker falls into a pocket, it is a foul. Penalty: 1 of your pocketed coins is returned to the board center and turn passes.
              </p>
              <p>
                <strong className="text-white">5. Slingshot Aiming:</strong> Position the striker using the horizontal wood slider, then click/touch the striker and <em className="text-amber-400">pull backwards</em> to aim and set power!
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

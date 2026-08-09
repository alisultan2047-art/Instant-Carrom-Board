/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import { StrikerState, GamePhase, GameMode } from '../types';
import { carromAudio } from '../game/audio';

interface BottomControlsProps {
  striker: StrikerState;
  onUpdateStriker: (updater: (prev: StrikerState) => StrikerState) => void;
  gamePhase: GamePhase;
  onChatClick: () => void;
  onMenuClick: () => void;
  activePlayerId: 'player1' | 'player2';
  gameMode: GameMode;
}

export const BottomControls: React.FC<BottomControlsProps> = ({
  striker,
  onUpdateStriker,
  gamePhase,
  onChatClick,
  onMenuClick,
  activePlayerId,
  gameMode,
}) => {
  const isAiTurn = gameMode === 'vs_computer' && activePlayerId === 'player2';
  const isSetupOrSliding = (gamePhase === 'setup' || gamePhase === 'sliding' || gamePhase === 'aiming') && !isAiTurn;
  const lastPercentRef = useRef(striker.percentX);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isSetupOrSliding) return;
    const value = parseFloat(e.target.value);
    
    // Play subtle wooden tick sounds on slide increments
    if (Math.abs(value - lastPercentRef.current) > 0.04) {
      carromAudio.playTick();
      lastPercentRef.current = value;
    }

    onUpdateStriker((prev) => {
      // Linear interpolation between left and right baseline boundaries:
      // BASELINE_LEFT_X = 87, BASELINE_RIGHT_X = 513
      const leftBoundary = 87;
      const rightBoundary = 513;
      const x = leftBoundary + value * (rightBoundary - leftBoundary);
      return {
        ...prev,
        percentX: value,
        x,
        // Reset speed since it is being positioned
        vx: 0,
        vy: 0,
      };
    });
  };

  return (
    <div className="w-full max-w-lg flex items-center justify-between gap-4 px-4 py-3 select-none">
      
      {/* Bottom Left: Chat Icon (Round Golden Button) */}
      <button
        id="chat_button"
        onClick={onChatClick}
        className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-b from-[#FFE07D] via-[#D4AF37] to-[#AA8513] border-2 border-[#FFE894] flex items-center justify-center shadow-lg active:scale-95 transition-all duration-150 cursor-pointer text-white relative group"
        title="Quick Chat Phrases"
      >
        <div className="absolute inset-0.5 rounded-full border border-amber-300 opacity-60 group-hover:opacity-100" />
        <svg 
          viewBox="0 0 24 24" 
          className="w-6 h-6 text-[#1a0e00] drop-shadow-sm"
          fill="currentColor"
        >
          <circle cx="6" cy="12" r="2"/>
          <circle cx="12" cy="12" r="2"/>
          <circle cx="18" cy="12" r="2"/>
        </svg>
      </button>

      {/* Middle: Striker Slider Track (Sleek Dark Matte Horizontal Pill) */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <span className="text-amber-500/90 font-sans text-[10px] font-bold tracking-widest uppercase mb-1.5">
          {gamePhase === 'rolling' ? 'SIMULATING PHYSICS...' : 'ADJUST STRIKER POSITION'}
        </span>
        
        {/* Custom Pill Slider Track Container */}
        <div className="w-full relative h-9 md:h-10 rounded-full overflow-hidden bg-gradient-to-b from-[#2A2D35] via-[#1F2127] to-[#121418] p-1 shadow-md border-2 border-[#2A2D35]">
          {/* Inner dark matte track face */}
          <div className="w-full h-full rounded-full bg-[#0A0B0E] relative flex items-center px-4 border border-white/5">
            {/* Guide line inside track */}
            <div className="w-full h-0.5 bg-[#1F2127] border-b border-white/5" />
            
            {/* Unobtrusive input range slider layered invisible on top */}
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={striker.percentX}
              onChange={handleSliderChange}
              disabled={!isSetupOrSliding}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize disabled:cursor-not-allowed z-30"
            />

            {/* Visual Striker Knob (Follows the range slider percent value!) */}
            <div 
              className="absolute top-1/2 -translate-y-1/2 w-8 h-8 rounded-full pointer-events-none transition-shadow z-20"
              style={{
                left: `calc(4px + ${striker.percentX * (100)}% - ${striker.percentX * 32}px)`,
                boxShadow: '0 3px 6px rgba(0, 0, 0, 0.45)'
              }}
            >
              {/* Gold concentric striker look */}
              <div className="w-full h-full rounded-full bg-radial from-[#FFF5B8] via-[#FFD700] to-[#B8860B] border border-amber-950 flex items-center justify-center">
                <div className="w-5 h-5 rounded-full border border-white/50 flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#B8860B] border border-white/60" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Right: Menu/Hamburger Icon (Round Golden Button) */}
      <button
        id="menu_button"
        onClick={onMenuClick}
        className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-b from-[#FFE07D] via-[#D4AF37] to-[#AA8513] border-2 border-[#FFE894] flex items-center justify-center shadow-lg active:scale-95 transition-all duration-150 cursor-pointer text-white relative group"
        title="Rules & Options"
      >
        <div className="absolute inset-0.5 rounded-full border border-amber-300 opacity-60 group-hover:opacity-100" />
        <svg 
          viewBox="0 0 24 24" 
          className="w-6 h-6 text-[#1a0e00] drop-shadow-sm"
          fill="none" 
          stroke="currentColor" 
          strokeWidth="3.5"
          strokeLinecap="round"
        >
          <line x1="4" y1="6" x2="20" y2="6"/>
          <line x1="4" y1="12" x2="20" y2="12"/>
          <line x1="4" y1="18" x2="20" y2="18"/>
        </svg>
      </button>

    </div>
  );
};

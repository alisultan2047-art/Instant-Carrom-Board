/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Avatar, AVATAR_LIST } from './Avatar';
import { carromAudio } from '../game/audio';

interface ProfileSelectorProps {
  p1Name: string;
  p2Name: string;
  p1Avatar: string;
  p2Avatar: string;
  onChangeP1Name: (name: string) => void;
  onChangeP2Name: (name: string) => void;
  onChangeP1Avatar: (avatarId: string) => void;
  onChangeP2Avatar: (avatarId: string) => void;
  isVsComputer?: boolean;
}

export const ProfileSelector: React.FC<ProfileSelectorProps> = ({
  p1Name,
  p2Name,
  p1Avatar,
  p2Avatar,
  onChangeP1Name,
  onChangeP2Name,
  onChangeP1Avatar,
  onChangeP2Avatar,
  isVsComputer = false,
}) => {
  const [activeTab, setActiveTab] = useState<'p1' | 'p2'>('p1');

  const selectedAvatarId = activeTab === 'p1' ? p1Avatar : p2Avatar;
  const selectedAvatarObj = AVATAR_LIST.find((a) => a.id === selectedAvatarId) || AVATAR_LIST[0];

  const handleSelectAvatar = (avatarId: string) => {
    carromAudio.playTick();
    if (activeTab === 'p1') {
      onChangeP1Avatar(avatarId);
    } else {
      onChangeP2Avatar(avatarId);
    }
  };

  return (
    <div className="w-full flex flex-col gap-3.5 bg-[#15181E] p-4 rounded-2xl border border-white/10 shadow-inner">
      {/* Section Title */}
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-amber-500 font-sans tracking-widest uppercase font-black flex items-center gap-1.5">
          <span>🎭</span> PLAYER PROFILE & AVATAR SELECTION
        </span>
        <span className="text-[10px] text-amber-400/80 font-mono bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
          12 Profiles Available
        </span>
      </div>

      {/* Player Tabs: Player 1 (White) | Player 2 (Black) */}
      <div className="grid grid-cols-2 gap-2 bg-black/40 p-1 rounded-xl border border-white/5">
        <button
          type="button"
          onClick={() => {
            carromAudio.playTick();
            setActiveTab('p1');
          }}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-sans font-bold transition-all duration-150 cursor-pointer ${
            activeTab === 'p1'
              ? 'bg-amber-500 text-black shadow-md scale-102'
              : 'text-white/70 hover:text-white hover:bg-white/5'
          }`}
        >
          <div className="w-5 h-5 rounded-full overflow-hidden border border-black/30 shrink-0">
            <Avatar avatarId={p1Avatar} />
          </div>
          <span className="truncate">P1: {p1Name || 'Player 1'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            carromAudio.playTick();
            setActiveTab('p2');
          }}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-sans font-bold transition-all duration-150 cursor-pointer ${
            activeTab === 'p2'
              ? 'bg-amber-500 text-black shadow-md scale-102'
              : 'text-white/70 hover:text-white hover:bg-white/5'
          }`}
        >
          <div className="w-5 h-5 rounded-full overflow-hidden border border-black/30 shrink-0">
            <Avatar avatarId={p2Avatar} />
          </div>
          <span className="truncate">P2: {p2Name || 'Player 2'}</span>
        </button>
      </div>

      {/* Name Input for Active Tab */}
      <div className="flex flex-col gap-1">
        <div className="flex justify-between items-center">
          <label className="text-[10px] text-[#E0E0E0]/70 font-sans font-bold flex items-center gap-1">
            <span>✏️</span> {activeTab === 'p1' ? 'Player 1 Name (White Coins)' : 'Player 2 Name (Black Coins)'}
          </label>
          <span className="text-[9px] text-amber-500/80 font-mono">
            {activeTab === 'p1' ? 'White Baseline' : 'Black Baseline'}
          </span>
        </div>
        {activeTab === 'p1' ? (
          <input
            type="text"
            maxLength={14}
            value={p1Name}
            onChange={(e) => onChangeP1Name(e.target.value)}
            placeholder="Elle"
            className="w-full px-3 py-2 bg-black/60 border border-white/10 hover:border-amber-500/40 focus:border-amber-500 rounded-xl text-xs text-white outline-none transition-all font-sans font-bold select-text cursor-text shadow-inner"
          />
        ) : (
          <input
            type="text"
            maxLength={14}
            value={p2Name}
            onChange={(e) => onChangeP2Name(e.target.value)}
            placeholder="Jerry"
            className="w-full px-3 py-2 bg-black/60 border border-white/10 hover:border-amber-500/40 focus:border-amber-500 rounded-xl text-xs text-white outline-none transition-all font-sans font-bold select-text cursor-text shadow-inner"
          />
        )}
      </div>

      {/* Selected Avatar Preview Banner */}
      <div className="flex items-center gap-3 bg-black/50 p-2.5 rounded-xl border border-amber-500/20">
        <div className="w-12 h-12 rounded-xl overflow-hidden border-2 border-amber-500 shadow-md shrink-0">
          <Avatar avatarId={selectedAvatarId} showGoldBorder />
        </div>
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm">{selectedAvatarObj.icon}</span>
            <span className="text-amber-400 font-sans font-extrabold text-xs tracking-wide truncate">
              {selectedAvatarObj.name}
            </span>
          </div>
          <span className="text-[10px] text-[#E0E0E0]/65 font-sans leading-tight mt-0.5 truncate">
            {selectedAvatarObj.description}
          </span>
        </div>
      </div>

      {/* Grid of 12 Avatars to Pick From */}
      <div className="flex flex-col gap-1">
        <span className="text-[10px] text-[#E0E0E0]/60 font-sans font-bold uppercase tracking-wider">
          Choose Profile Avatar ({activeTab === 'p1' ? p1Name || 'Player 1' : p2Name || 'Player 2'}):
        </span>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-40 overflow-y-auto p-1 bg-black/30 rounded-xl border border-white/5">
          {AVATAR_LIST.map((av) => {
            const isSelected = av.id === selectedAvatarId;
            return (
              <button
                key={av.id}
                type="button"
                onClick={() => handleSelectAvatar(av.id)}
                className={`group relative flex flex-col items-center gap-1 p-1.5 rounded-xl border transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500/20 border-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.3)] scale-105'
                    : 'bg-black/40 border-white/5 hover:border-amber-500/40 hover:bg-black/60'
                }`}
                title={`${av.name} - ${av.description}`}
              >
                <div className="w-9 h-9 md:w-10 md:h-10 rounded-lg overflow-hidden border border-white/10 group-hover:scale-105 transition-transform">
                  <Avatar avatarId={av.id} />
                </div>
                <span className="text-[9px] font-sans font-bold text-center leading-none text-[#E0E0E0]/90 truncate w-full px-0.5">
                  {av.name}
                </span>
                {isSelected && (
                  <div className="absolute -top-1 -right-1 bg-amber-500 text-black rounded-full w-3.5 h-3.5 flex items-center justify-center text-[8px] font-black shadow-xs">
                    ✓
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

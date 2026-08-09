/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Player, GameRulesState } from '../types';
import { Avatar } from './Avatar';

interface HeaderProps {
  player1: Player;
  player2: Player;
  rules: GameRulesState;
  turnTimeLeft?: number;
  gamePhase?: string;
}

export const Header: React.FC<HeaderProps> = ({ player1, player2, rules, turnTimeLeft, gamePhase }) => {
  const activeTurn = rules.currentTurn;

  return (
    <div className="w-full flex flex-col items-center gap-1.5 px-4 py-2 select-none">
      {/* Upper Grid: Player 1 Card | Stakes Pot | Player 2 Card */}
      <div className="w-full max-w-lg flex items-center justify-between gap-2 md:gap-4">
        
        {/* Player 1 Card (Elle - White) */}
        <div 
          className={`flex items-center gap-2.5 p-1.5 md:p-2 rounded-2xl transition-all duration-300 border ${
            activeTurn === 'player1' 
              ? `bg-[#1a1e28]/95 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.25)] scale-102 ${
                  turnTimeLeft !== undefined && turnTimeLeft <= 3 ? 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)] animate-pulse' : ''
                }` 
              : 'bg-[#0F1116]/80 border-white/5 opacity-85'
          }`}
        >
          {/* Avatar with Gold Frame & Gold Star Badge */}
          <div className="relative">
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl overflow-hidden border-2 border-amber-500 shadow-md">
              <Avatar avatarId={player1.avatar} showGoldBorder />
            </div>
            {/* Gold Star Badge (Left top corner of avatar) */}
            <div className="absolute -top-1 -left-1 bg-amber-500 text-black rounded-full p-0.5 w-4 h-4 flex items-center justify-center text-[9px] font-bold shadow-xs">
              ★
            </div>
            {/* Level count tag (Right bottom corner of avatar, as in screenshot) */}
            <div className="absolute -bottom-1 -right-1 bg-amber-500 text-black text-[9px] font-extrabold px-1 rounded-sm border border-black/50">
              26
            </div>
          </div>

          {/* Name & Coin details */}
          <div className="flex flex-col">
            <span className="text-[#E0E0E0] font-sans text-xs md:text-sm font-semibold tracking-wide flex items-center gap-1">
              {player1.name}
              {activeTurn === 'player1' && (
                <span className="inline-block w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              )}
            </span>
            
            {/* Pocketed Coins Indicators & Score */}
            <div className="flex items-center gap-1.5 mt-0.5">
              {/* White coin graphic indicator */}
              <div className="w-4 h-4 rounded-full bg-radial from-white to-[#DCDCDC] border border-[#B0B0B0] flex items-center justify-center shadow-xs">
                <div className="w-2 h-2 rounded-full border border-[#808080]" />
              </div>
              <span className="text-[#E0E0E0] font-mono text-sm font-extrabold">{player1.score}</span>
            </div>
          </div>
        </div>

        {/* Middle: Stakes / Match Chips Pile (Mimicking "20 000" stack in screenshot) */}
        <div className="flex flex-col items-center justify-center text-center shrink-0 min-w-[90px]">
          {/* Stack of Gold Coins Visual */}
          <div className="flex items-center justify-center -space-x-1 mb-1 animate-bounce duration-1000">
            <div className="w-4 h-4 rounded-full bg-radial from-amber-300 via-amber-500 to-amber-800 border border-amber-300 shadow-xs" />
            <div className="w-5 h-5 rounded-full bg-radial from-amber-200 via-amber-500 to-amber-700 border border-amber-200 shadow-sm relative z-10 -translate-y-0.5" />
            <div className="w-4 h-4 rounded-full bg-radial from-amber-300 via-amber-500 to-amber-800 border border-amber-300 shadow-xs" />
          </div>
          {/* Stakes Value */}
          <span className="text-white font-mono text-base md:text-lg font-black tracking-widest bg-black/40 px-3 py-0.5 rounded-full border border-white/5 shadow-inner">
            20,000
          </span>
          <span className="text-amber-500 font-sans text-[9px] font-bold tracking-widest uppercase mt-0.5 opacity-80">
            MATCH POOL
          </span>

          {/* Dynamic Turn Countdown Timer */}
          {(gamePhase === 'setup' || gamePhase === 'sliding' || gamePhase === 'aiming') && turnTimeLeft !== undefined && (
            <div className={`mt-1.5 flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-mono font-black transition-all duration-300 ${
              turnTimeLeft <= 3 
                ? 'bg-red-500/25 border-red-500 text-red-400 shadow-[0_0_8px_rgba(239,68,68,0.5)] animate-bounce' 
                : 'bg-[#15181E]/95 border-amber-500/30 text-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.1)]'
            }`}>
              <span>⏳</span>
              <span>{turnTimeLeft}s</span>
            </div>
          )}
        </div>

        {/* Player 2 Card (Jerry - Black) */}
        <div 
          className={`flex items-center gap-2.5 p-1.5 md:p-2 rounded-2xl transition-all duration-300 border ${
            activeTurn === 'player2' 
              ? `bg-[#1a1e28]/95 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.25)] scale-102 ${
                  turnTimeLeft !== undefined && turnTimeLeft <= 3 ? 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)] animate-pulse' : ''
                }` 
              : 'bg-[#0F1116]/80 border-white/5 opacity-85'
          }`}
        >
          {/* Name & Coin details */}
          <div className="flex flex-col items-end">
            <span className="text-[#E0E0E0] font-sans text-xs md:text-sm font-semibold tracking-wide flex items-center gap-1">
              {activeTurn === 'player2' && (
                <span className="inline-block w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              )}
              {player2.name}
            </span>
            
            {/* Pocketed Coins Indicators & Score */}
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[#E0E0E0] font-mono text-sm font-extrabold">{player2.score}</span>
              {/* Black coin graphic indicator */}
              <div className="w-4 h-4 rounded-full bg-radial from-[#444444] via-[#222222] to-[#0F0F0F] border border-[#333333] flex items-center justify-center shadow-xs">
                <div className="w-2 h-2 rounded-full border border-[#444444]" />
              </div>
            </div>
          </div>

          {/* Avatar with Gold Frame & Gold Star Badge */}
          <div className="relative">
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl overflow-hidden border-2 border-amber-500 shadow-md">
              <Avatar avatarId={player2.avatar} showGoldBorder />
            </div>
            {/* Gold Star Badge (Right top corner of avatar) */}
            <div className="absolute -top-1 -right-1 bg-amber-500 text-black rounded-full p-0.5 w-4 h-4 flex items-center justify-center text-[9px] font-bold shadow-xs">
              ★
            </div>
            {/* Level count tag (Left bottom corner of avatar) */}
            <div className="absolute -bottom-1 -left-1 bg-amber-500 text-black text-[9px] font-extrabold px-1 rounded-sm border border-black/50">
              31
            </div>
          </div>
        </div>

      </div>

      {/* Queen Covered Status Bar */}
      {rules.queenStatus !== 'on_board' && (
        <div className="mt-1 flex items-center justify-center gap-1.5 px-4 py-1 rounded-full bg-black/40 border border-red-500/20 text-xs text-red-300 font-sans shadow-inner">
          <div className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse border border-red-400" />
          <span className="font-semibold tracking-wide">
            {rules.queenStatus === 'pocketed_uncovered' && `QUEEN POCKETED! Waiting for Cover...`}
            {rules.queenStatus === 'covered' && `QUEEN COVERED & LOCKED!`}
          </span>
        </div>
      )}
    </div>
  );
};

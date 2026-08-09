/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface ChatPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (text: string) => void;
}

const CHAT_PHRASES = [
  "Nice shot! 🎯",
  "Lucky strike! 🍀",
  "Ouch, close! 😮",
  "Oops! 😅",
  "Good game! 🤝",
  "Aha, watch this! 😎",
  "No way! 🤯",
  "Haha! 😂",
  "You got this! 🔥"
];

const EMOJIS = ["🔥", "😎", "😂", "👑", "👍", "😮", "🎯", "💔"];

export const ChatPopup: React.FC<ChatPopupProps> = ({ isOpen, onClose, onSend }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none animate-fade-in">
      <div className="w-full max-w-sm bg-gradient-to-b from-[#1F2127] to-[#0A0B0E] border-2 border-amber-500 rounded-3xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-[#15181E] px-6 py-4 border-b border-amber-500/20 flex justify-between items-center">
          <span className="text-amber-500 font-sans font-bold tracking-wide flex items-center gap-2 text-sm md:text-base">
            💬 QUICK BANTER
          </span>
          <button 
            onClick={onClose} 
            className="text-white/60 hover:text-white text-lg font-bold w-7 h-7 rounded-full bg-black/20 flex items-center justify-center"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col gap-5">
          {/* Emojis Grid */}
          <div>
            <span className="text-amber-500/80 text-[11px] font-bold uppercase tracking-wider mb-2 block">
              Express Emojis
            </span>
            <div className="grid grid-cols-4 gap-3">
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => {
                    onSend(emoji);
                    onClose();
                  }}
                  className="h-12 rounded-xl bg-black/30 border border-white/5 text-2xl flex items-center justify-center active:scale-95 hover:bg-black/50 transition-all duration-150 cursor-pointer"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Phrases List */}
          <div>
            <span className="text-amber-500/80 text-[11px] font-bold uppercase tracking-wider mb-2 block">
              Friendly Chat Phrases
            </span>
            <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-1">
              {CHAT_PHRASES.map((phrase) => (
                <button
                  key={phrase}
                  onClick={() => {
                    onSend(phrase);
                    onClose();
                  }}
                  className="w-full text-left py-2.5 px-4 rounded-xl bg-black/20 border border-white/5 text-[#E0E0E0] font-sans text-xs md:text-sm font-medium hover:bg-amber-500/10 hover:border-amber-500/30 active:scale-99 transition-all duration-150 cursor-pointer"
                >
                  {phrase}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

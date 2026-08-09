/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CoinColor = 'white' | 'black' | 'red' | 'striker';

export interface Vector2D {
  x: number;
  y: number;
}

export interface Coin {
  id: string;
  color: CoinColor;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  mass: number;
  isPocketed: boolean;
  scale: number; // For pocketing shrink animation
}

export interface StrikerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  mass: number;
  isPocketed: boolean;
  scale: number;
  // Placement state
  percentX: number; // 0 to 1 along the bottom baseline
  isPlaced: boolean;
  isAiming: boolean;
  aimAngle: number; // in radians
  aimPower: number; // 0 to 1
  dragStart: Vector2D | null;
  dragCurrent: Vector2D | null;
}

export interface Player {
  id: 'player1' | 'player2';
  name: string;
  avatar: string;
  coinColor: 'white' | 'black';
  score: number; // coins pocketed
  totalScore: number; // absolute score points
  starCount: number;
}

export type GamePhase = 
  | 'setup'       // Striker placement phase
  | 'aiming'      // Adjusting aim and power
  | 'sliding'     // Adjusting slider positioning
  | 'rolling'     // Physics simulation is running (coins are moving)
  | 'turn_resolve'// Post-shot rule evaluation
  | 'game_over';  // Match finished

export type GameMode = 'vs_computer' | 'pass_play_opposite' | 'pass_play_same_side';

export interface GameRulesState {
  currentTurn: 'player1' | 'player2';
  queenStatus: 'on_board' | 'pocketed_uncovered' | 'covered' | 'returned';
  queenPocketedBy: 'player1' | 'player2' | null;
  coinsPocketedThisTurn: CoinColor[];
  strikerFoulThisTurn: boolean;
  firstHitColor: CoinColor | null;
  statusMessage: string;
  foulType: 'none' | 'striker_pocketed' | 'no_hit' | 'wrong_coin_hit' | 'striker_backward_hit';
  isQueenCoverTurn: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'player1' | 'player2';
  text: string;
  createdAt: number;
}

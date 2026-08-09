/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Coin, CoinColor, Player, GameRulesState, GamePhase } from '../types';
import { BOARD_SIZE } from './physics';
import { carromAudio } from './audio';

/**
 * Checks if the game is over.
 * The game is over when:
 * 1. All White coins are pocketed and the Queen is covered. (Player 1 wins)
 * 2. All Black coins are pocketed and the Queen is covered. (Player 2 wins)
 */
export function checkGameOver(
  coins: Coin[],
  rules: GameRulesState,
  player1: Player,
  player2: Player
): { isOver: boolean; winner: Player | null; reason: string } {
  const activeWhite = coins.some(c => c.color === 'white' && !c.isPocketed);
  const activeBlack = coins.some(c => c.color === 'black' && !c.isPocketed);
  const activeQueen = coins.some(c => c.color === 'red' && !c.isPocketed);

  // If queen is not covered yet, the game is not fully over, but if all coins are pocketed we must handle it.
  if (!activeWhite && !activeQueen && rules.queenStatus === 'covered') {
    return { isOver: true, winner: player1, reason: `${player1.name} pocketed all White coins and covered the Queen!` };
  }
  if (!activeBlack && !activeQueen && rules.queenStatus === 'covered') {
    return { isOver: true, winner: player2, reason: `${player2.name} pocketed all Black coins and covered the Queen!` };
  }

  // If there are no coins of a player left on board, but Queen is still on board
  if (!activeWhite && activeQueen) {
    // Player 1 pocketed all coins but Queen is still there. They can try to pocket Queen.
  }

  // Fallback win: if all white/black are pocketed and queen was pocketed by someone
  if (!activeWhite && rules.queenStatus === 'covered' && rules.queenPocketedBy === 'player1') {
    return { isOver: true, winner: player1, reason: `${player1.name} pocketed all White coins!` };
  }
  if (!activeBlack && rules.queenStatus === 'covered' && rules.queenPocketedBy === 'player2') {
    return { isOver: true, winner: player2, reason: `${player2.name} pocketed all Black coins!` };
  }

  // If absolutely no coins are left on board at all
  if (coins.every(c => c.isPocketed)) {
    const p1Score = coins.filter(c => c.color === 'white' && c.isPocketed).length;
    const p2Score = coins.filter(c => c.color === 'black' && c.isPocketed).length;
    if (p1Score > p2Score) {
      return { isOver: true, winner: player1, reason: `${player1.name} has higher score!` };
    } else if (p2Score > p1Score) {
      return { isOver: true, winner: player2, reason: `${player2.name} has higher score!` };
    } else {
      // Tie or whoever pocketed Queen wins
      if (rules.queenPocketedBy === 'player1') {
        return { isOver: true, winner: player1, reason: `Tie broken by Queen cover!` };
      } else if (rules.queenPocketedBy === 'player2') {
        return { isOver: true, winner: player2, reason: `Tie broken by Queen cover!` };
      }
      return { isOver: true, winner: player1, reason: `Defaulting victory to Player 1` };
    }
  }

  return { isOver: false, winner: null, reason: '' };
}

/**
 * Resolves the rules after all coins have stopped moving.
 * Modifies players scores and rules state.
 * Returns coins that need to be returned to the board center as penalty/uncovered Queen.
 */
export function resolveTurn(
  coins: Coin[],
  rules: GameRulesState,
  p1: Player,
  p2: Player,
  strikerPocketed: boolean,
  hitCoins: CoinColor[]
): {
  nextPhase: GamePhase;
  coinsToReturn: CoinColor[];
  updatedRules: GameRulesState;
  updatedP1: Player;
  updatedP2: Player;
} {
  const updatedRules = { ...rules };
  const updatedP1 = { ...p1 };
  const updatedP2 = { ...p2 };
  const coinsToReturn: CoinColor[] = [];

  const activePlayerId = rules.currentTurn;
  const isP1 = activePlayerId === 'player1';
  const playerColor = isP1 ? 'white' : 'black';
  const opponentColor = isP1 ? 'black' : 'white';

  // Count coins pocketed THIS turn
  const pocketedThisTurn = updatedRules.coinsPocketedThisTurn;
  const pocketedOwn = pocketedThisTurn.filter(c => c === playerColor).length;
  const pocketedOpponent = pocketedThisTurn.filter(c => c === opponentColor).length;
  const pocketedQueen = pocketedThisTurn.includes('red');

  let keepTurn = false;
  let msg = '';

  // 1. Check Striker Foul
  if (strikerPocketed) {
    updatedRules.strikerFoulThisTurn = true;
    updatedRules.foulType = 'striker_pocketed';
    msg = `${isP1 ? p1.name : p2.name} committed a Foul! Striker pocketed.`;
    carromAudio.playFoul();

    // Penalty: return one pocketed coin of their color to center (if they have pocketed at least one)
    const activePlayer = isP1 ? updatedP1 : updatedP2;
    if (activePlayer.score > 0) {
      activePlayer.score--;
      coinsToReturn.push(playerColor);
      msg += ` 1 ${playerColor} coin returned to center.`;
    }

    // Turn passes
    updatedRules.currentTurn = isP1 ? 'player2' : 'player1';
    keepTurn = false;

    // Handle Queen uncovered if pocketed this turn and striker fouled
    if (pocketedQueen) {
      coinsToReturn.push('red');
      updatedRules.queenStatus = 'on_board';
      updatedRules.queenPocketedBy = null;
      updatedRules.isQueenCoverTurn = false;
      msg += ' Queen returned due to foul.';
    } else if (updatedRules.isQueenCoverTurn) {
      // Failed to cover due to foul
      coinsToReturn.push('red');
      updatedRules.queenStatus = 'on_board';
      updatedRules.queenPocketedBy = null;
      updatedRules.isQueenCoverTurn = false;
      msg += ' Queen returned: failed to cover (foul).';
    }
  } else {
    // No striker foul. Let's check Queen logic first.
    if (updatedRules.isQueenCoverTurn) {
      // This turn was the cover shot!
      if (pocketedOwn > 0) {
        // Success! Queen is covered!
        updatedRules.queenStatus = 'covered';
        updatedRules.isQueenCoverTurn = false;
        // Credit queen bonus points
        const activePlayer = isP1 ? updatedP1 : updatedP2;
        activePlayer.totalScore += 3; // Queen bonus points
        msg = `${activePlayer.name} successfully COVERED the Queen! +3 Bonus points!`;
        carromAudio.playWin();
        keepTurn = true; // Gets another turn because they pocketed their own coin!
      } else {
        // Failed to cover. Queen returns to the center.
        coinsToReturn.push('red');
        updatedRules.queenStatus = 'on_board';
        updatedRules.queenPocketedBy = null;
        updatedRules.isQueenCoverTurn = false;
        msg = `${isP1 ? p1.name : p2.name} failed to cover the Queen! Queen returned to center.`;
        keepTurn = pocketedOpponent > 0 ? false : false; // Turn passes
      }
    } else if (pocketedQueen) {
      // Pocketed Queen on a normal turn. Now enters cover-shot state.
      updatedRules.queenStatus = 'pocketed_uncovered';
      updatedRules.queenPocketedBy = activePlayerId;
      updatedRules.isQueenCoverTurn = true;
      msg = `${isP1 ? p1.name : p2.name} pocketed the Queen! Must pocket a ${playerColor} coin on the next shot to COVER.`;
      keepTurn = true; // Gets the cover shot turn immediately
    } else {
      // Normal turn (no Queen involvement)
      if (pocketedOwn > 0) {
        msg = `${isP1 ? p1.name : p2.name} pocketed ${pocketedOwn} ${playerColor} coin(s)! Extra turn!`;
        keepTurn = true;
      } else if (pocketedOpponent > 0) {
        msg = `${isP1 ? p1.name : p2.name} pocketed opponent's ${opponentColor} coin. Turn passes.`;
        keepTurn = false;
      } else {
        // No coin pocketed.
        // Check for no-hit foul or normal turn pass
        if (hitCoins.length === 0) {
          updatedRules.foulType = 'no_hit';
          msg = `No contact! Turn passes to ${isP1 ? p2.name : p1.name}.`;
        } else {
          msg = `Turn passes to ${isP1 ? p2.name : p1.name}.`;
        }
        keepTurn = false;
      }
    }
  }

  // Update scores for pocketed coins
  const p1CoinsPocketed = pocketedThisTurn.filter(c => c === 'white').length;
  const p2CoinsPocketed = pocketedThisTurn.filter(c => c === 'black').length;

  // Add scores (avoid dropping below 0)
  if (!strikerPocketed) {
    updatedP1.score = Math.max(0, updatedP1.score + p1CoinsPocketed);
    updatedP2.score = Math.max(0, updatedP2.score + p2CoinsPocketed);
  } else {
    // If striker was pocketed, we already subtracted 1 as penalty if score > 0.
    // Let's add any new coins pocketed EXCEPT the penalty
    updatedP1.score = Math.max(0, updatedP1.score + p1CoinsPocketed);
    updatedP2.score = Math.max(0, updatedP2.score + p2CoinsPocketed);
  }

  // Update turn
  if (!keepTurn) {
    updatedRules.currentTurn = isP1 ? 'player2' : 'player1';
  }

  // Reset turn-specific values
  updatedRules.coinsPocketedThisTurn = [];
  updatedRules.strikerFoulThisTurn = false;
  updatedRules.statusMessage = msg;

  return {
    nextPhase: 'setup',
    coinsToReturn,
    updatedRules,
    updatedP1,
    updatedP2,
  };
}

/**
 * Place a coin back in the center (due to penalty or uncovered Queen).
 * Spreads them slightly around the exact center if center is already occupied.
 */
export function returnCoinToCenter(
  coins: Coin[],
  color: CoinColor
): Coin {
  const centerX = BOARD_SIZE / 2;
  const centerY = BOARD_SIZE / 2;
  const coinRadius = 14;

  // Find a free spot close to center to avoid overlapping with existing coins
  let placementX = centerX;
  let placementY = centerY;
  let attempts = 0;
  let overlapFound = true;

  while (overlapFound && attempts < 12) {
    overlapFound = false;
    for (const other of coins) {
      if (other.isPocketed) continue;
      const dx = other.x - placementX;
      const dy = other.y - placementY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < other.radius + coinRadius - 1) {
        overlapFound = true;
        break;
      }
    }

    if (overlapFound) {
      attempts++;
      // Spiral outward slightly
      const angle = (attempts * Math.PI) / 4;
      const radius = coinRadius * 2.2 * Math.ceil(attempts / 4);
      placementX = centerX + Math.cos(angle) * radius;
      placementY = centerY + Math.sin(angle) * radius;
    }
  }

  return {
    id: `${color}_returned_${Date.now()}_${Math.random()}`,
    color,
    x: placementX,
    y: placementY,
    vx: 0,
    vy: 0,
    radius: coinRadius,
    mass: 1.0,
    isPocketed: false,
    scale: 1.0,
  };
}

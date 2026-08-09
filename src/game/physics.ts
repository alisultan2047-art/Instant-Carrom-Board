/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Coin, StrikerState, Vector2D, CoinColor, GameMode } from '../types';
import { carromAudio } from './audio';

// Constants
export const BOARD_SIZE = 600; // Internal coordinate grid
export const CUSHION_WIDTH = 42; // Inner play area margin
export const FRICTION = 0.985; // Multiplier per frame (damping)
export const RESTITUTION = 0.85; // Elasticity coefficient (bounciness of coins)
export const STRIKER_RESTITUTION = 0.75; // Striker is heavier and slightly deader
export const MIN_SPEED_THRESHOLD = 0.12; // Snap to zero if slower than this

// Pockets positioned in the 4 corners, offset slightly into the cushion
export const POCKETS = [
  { x: CUSHION_WIDTH + 8, y: CUSHION_WIDTH + 8, radius: 25 }, // Top-Left
  { x: BOARD_SIZE - CUSHION_WIDTH - 8, y: CUSHION_WIDTH + 8, radius: 25 }, // Top-Right
  { x: CUSHION_WIDTH + 8, y: BOARD_SIZE - CUSHION_WIDTH - 8, radius: 25 }, // Bottom-Left
  { x: BOARD_SIZE - CUSHION_WIDTH - 8, y: BOARD_SIZE - CUSHION_WIDTH - 8, radius: 25 }, // Bottom-Right
];

// Baselines for striker placement (e.g. bottom bar)
export const BASELINE_BOTTOM_Y = BOARD_SIZE - 95;
export const BASELINE_LEFT_X = CUSHION_WIDTH + 45;
export const BASELINE_RIGHT_X = BOARD_SIZE - CUSHION_WIDTH - 45;

/**
 * Apply friction to slow down moving items.
 */
export function applyFriction(item: { vx: number; vy: number }) {
  item.vx *= FRICTION;
  item.vy *= FRICTION;

  const speed = Math.sqrt(item.vx * item.vx + item.vy * item.vy);
  if (speed < MIN_SPEED_THRESHOLD) {
    item.vx = 0;
    item.vy = 0;
  }
}

/**
 * Handle walls/cushion collisions.
 */
export function handleWallCollisions(item: { x: number; y: number; vx: number; vy: number; radius: number }) {
  const minX = CUSHION_WIDTH + item.radius;
  const maxX = BOARD_SIZE - CUSHION_WIDTH - item.radius;
  const minY = CUSHION_WIDTH + item.radius;
  const maxY = BOARD_SIZE - CUSHION_WIDTH - item.radius;

  let hitWall = false;
  let impactSpeed = 0;

  if (item.x < minX) {
    item.x = minX;
    impactSpeed = Math.abs(item.vx);
    item.vx = -item.vx * RESTITUTION;
    hitWall = true;
  } else if (item.x > maxX) {
    item.x = maxX;
    impactSpeed = Math.abs(item.vx);
    item.vx = -item.vx * RESTITUTION;
    hitWall = true;
  }

  if (item.y < minY) {
    item.y = minY;
    impactSpeed = Math.abs(item.vy);
    item.vy = -item.vy * RESTITUTION;
    hitWall = true;
  } else if (item.y > maxY) {
    item.y = maxY;
    impactSpeed = Math.abs(item.vy);
    item.vy = -item.vy * RESTITUTION;
    hitWall = true;
  }

  if (hitWall && impactSpeed > 0.5) {
    // Play thud sound, proportional to speed (max volume ratio around 12px/frame)
    const volume = Math.min(1.0, impactSpeed / 12);
    carromAudio.playThud(volume);
  }
}

/**
 * Detects if coin is falling into a pocket and handles suction/sinking animation.
 * Returns true if coin is fully pocketed and should be removed/inactive.
 */
export function updatePocketing(
  item: { x: number; y: number; vx: number; vy: number; radius: number; scale: number; isPocketed: boolean },
  dt: number
): boolean {
  if (item.isPocketed) return true;

  for (const pocket of POCKETS) {
    const dx = item.x - pocket.x;
    const dy = item.y - pocket.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // Coin starts entering pocket
    if (dist < pocket.radius + 5) {
      // Pull toward pocket center (gravity/suction force)
      const pullForce = 0.15;
      item.vx += (pocket.x - item.x) * pullForce;
      item.vy += (pocket.y - item.y) * pullForce;

      // Slow down
      item.vx *= 0.85;
      item.vy *= 0.85;

      // Shrink scaling
      const targetScale = Math.max(0, (dist / (pocket.radius + 5)));
      item.scale = Math.max(0.1, item.scale - (item.scale - targetScale) * 0.4);

      // Fully pocketed when close enough to center
      if (dist < pocket.radius - 2) {
        item.isPocketed = true;
        item.scale = 0;
        item.vx = 0;
        item.vy = 0;
        carromAudio.playPocket();
        return true;
      }
    }
  }

  // Restore scale if somehow escaped pocket boundaries
  if (item.scale < 1.0) {
    item.scale = Math.min(1.0, item.scale + 0.05);
  }

  return false;
}

/**
 * Circle-to-Circle Collision Resolution.
 */
export function resolveCircleCollision(
  c1: { x: number; y: number; vx: number; vy: number; radius: number; mass: number; id: string },
  c2: { x: number; y: number; vx: number; vy: number; radius: number; mass: number; id: string }
): { hit: boolean; firstHitId1?: string; firstHitId2?: string } {
  const dx = c2.x - c1.x;
  const dy = c2.y - c1.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const minDist = c1.radius + c2.radius;

  if (dist >= minDist || dist === 0) {
    return { hit: false };
  }

  // Normal vector
  const nx = dx / dist;
  const ny = dy / dist;

  // Resolve overlap (Static Collision Resolution)
  const overlap = minDist - dist;
  // Distribute separation based on mass ratio (light coins push away more than heavy striker)
  const totalMass = c1.mass + c2.mass;
  const ratio1 = c2.mass / totalMass;
  const ratio2 = c1.mass / totalMass;

  c1.x -= nx * overlap * ratio1;
  c1.y -= ny * overlap * ratio1;
  c2.x += nx * overlap * ratio2;
  c2.y += ny * overlap * ratio2;

  // Relative velocity
  const rvx = c2.vx - c1.vx;
  const rvy = c2.vy - c1.vy;

  // Velocity along normal
  const velAlongNormal = rvx * nx + rvy * ny;

  // Do not resolve if velocities are already separating
  if (velAlongNormal > 0) {
    return { hit: false };
  }

  // Coeff of restitution (bounciness)
  const e = Math.min(RESTITUTION, STRIKER_RESTITUTION);

  // Impulse scalar
  let impulseScalar = -(1 + e) * velAlongNormal;
  impulseScalar /= (1 / c1.mass + 1 / c2.mass);

  // Apply impulse
  const rx = impulseScalar * nx;
  const ry = impulseScalar * ny;

  c1.vx -= (1 / c1.mass) * rx;
  c1.vy -= (1 / c1.mass) * ry;
  c2.vx += (1 / c2.mass) * rx;
  c2.vy += (1 / c2.mass) * ry;

  // Sound calculation
  const impactSpeed = Math.abs(velAlongNormal);
  if (impactSpeed > 0.4) {
    // Map speed to audio volume
    const volume = Math.min(1.0, impactSpeed / 10);
    carromAudio.playClack(volume);
  }

  return { hit: true, firstHitId1: c1.id, firstHitId2: c2.id };
}

/**
 * Standard arrangement of Carrom pieces in the center.
 * Queen in the exact center (0,0 relative), surrounded by 6 pieces (alternating white/black),
 * and an outer circle of 12 pieces (alternating).
 */
export function getInitialCoins(): Coin[] {
  const coins: Coin[] = [];
  const centerX = BOARD_SIZE / 2;
  const centerY = BOARD_SIZE / 2;
  const coinRadius = 14;
  const coinMass = 1.0;

  // 1. Queen at center
  coins.push({
    id: 'queen',
    color: 'red',
    x: centerX,
    y: centerY,
    vx: 0,
    vy: 0,
    radius: coinRadius,
    mass: coinMass,
    isPocketed: false,
    scale: 1.0,
  });

  // 2. Inner ring: 6 coins immediately surrounding the Queen
  // Radius of inner circle is 2 * coinRadius (since they touch the center Queen)
  const innerRadius = coinRadius * 2;
  // Pattern in inner ring: alternating color, let's say W, B, W, B, W, B
  const innerColors: CoinColor[] = ['white', 'black', 'white', 'black', 'white', 'black'];

  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3; // 60 degrees apart
    const x = centerX + Math.cos(angle) * innerRadius;
    const y = centerY + Math.sin(angle) * innerRadius;

    coins.push({
      id: `inner_${i}`,
      color: innerColors[i],
      x,
      y,
      vx: 0,
      vy: 0,
      radius: coinRadius,
      mass: coinMass,
      isPocketed: false,
      scale: 1.0,
    });
  }

  // 3. Outer ring: 12 coins surrounding the inner ring
  // Outer radius is roughly 2 * innerRadius * cos(30 deg) = 2 * 2 * R * 0.866 = ~3.46 * R.
  // We can place them precisely so they lock hex-style:
  // To avoid physical overlaps, we place 6 at vertices (radius = 4 * coinRadius)
  // and 6 on the flat edges (radius = 2 * coinRadius * sqrt(3) ≈ 3.464 * coinRadius)
  // Let's create a perfect alternating design of 6 White and 6 Black for the outer ring!
  const outerColors: CoinColor[] = [
    'black', 'white', 'black', 'white', 'black', 'white',
    'black', 'white', 'black', 'white', 'black', 'white'
  ];

  // Alternating outer layout:
  // We place 12 pieces at 30 degree increments (i * PI / 6).
  // Some are slightly closer, some further to lock perfectly.
  // In Carrom, standard hexagonal layout:
  // - Vertices: 6 coins at angle i * 60 deg with radius = 4 * R
  // - Midpoints: 6 coins at angle i * 60 + 30 deg with radius = 2 * sqrt(3) * R (approx 3.464 * R)
  for (let i = 0; i < 12; i++) {
    const isVertex = i % 2 === 0;
    const angle = (i * Math.PI) / 6; // 30 degrees apart
    const radius = isVertex ? coinRadius * 4.02 : coinRadius * 3.48; // Tiny spacing cushion so they don't overlap at init

    const x = centerX + Math.cos(angle) * radius;
    const y = centerY + Math.sin(angle) * radius;

    coins.push({
      id: `outer_${i}`,
      color: outerColors[i],
      x,
      y,
      vx: 0,
      vy: 0,
      radius: coinRadius,
      mass: coinMass,
      isPocketed: false,
      scale: 1.0,
    });
  }

  return coins;
}

/**
 * Get initial state for striker
 */
export function getInitialStriker(activePlayerId: 'player1' | 'player2' = 'player1', gameMode: GameMode = 'vs_computer'): StrikerState {
  const isOpposite = (gameMode === 'vs_computer' || gameMode === 'pass_play_opposite') && activePlayerId === 'player2';
  const strikerY = isOpposite ? 95 : BASELINE_BOTTOM_Y;
  const initialAngle = isOpposite ? Math.PI / 2 : -Math.PI / 2;

  return {
    x: BOARD_SIZE / 2,
    y: strikerY,
    vx: 0,
    vy: 0,
    radius: 18, // Striker is larger
    mass: 3.0,  // Striker is heavier!
    isPocketed: false,
    scale: 1.0,
    percentX: 0.5,
    isPlaced: true,
    isAiming: false,
    aimAngle: initialAngle,
    aimPower: 0,
    dragStart: null,
    dragCurrent: null,
  };
}

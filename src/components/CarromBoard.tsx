/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Coin, StrikerState, Vector2D, GamePhase, Player, GameMode } from '../types';
import { BOARD_SIZE, CUSHION_WIDTH, POCKETS, BASELINE_BOTTOM_Y, BASELINE_LEFT_X, BASELINE_RIGHT_X } from '../game/physics';

interface CarromBoardProps {
  coins: Coin[];
  striker: StrikerState;
  onUpdateStriker: (updater: (prev: StrikerState) => StrikerState) => void;
  onShoot: (vx: number, vy: number) => void;
  gamePhase: GamePhase;
  activePlayerId: 'player1' | 'player2';
  player1: Player;
  player2: Player;
  gameMode: GameMode;
}

export const CarromBoard: React.FC<CarromBoardProps> = ({
  coins,
  striker,
  onUpdateStriker,
  onShoot,
  gamePhase,
  activePlayerId,
  player1,
  player2,
  gameMode,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dimensions, setDimensions] = useState({ width: 500, height: 500 });

  // Update canvas sizing on resize
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width } = entry.contentRect;
        // Keep square aspect ratio
        const size = Math.min(width, 550); // Cap size for elegance
        setDimensions({ width: size, height: size });
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Map screen mouse/touch coordinates to internal 600x600 coordinates
  const getInternalCoords = (clientX: number, clientY: number, rect: DOMRect): Vector2D => {
    const scaleX = BOARD_SIZE / rect.width;
    const scaleY = BOARD_SIZE / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  // Draggable slider bar or striker placement handles
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gamePhase !== 'setup' && gamePhase !== 'sliding') return;
    // Prevent human player from dragging during computer AI's turn
    if (gameMode === 'vs_computer' && activePlayerId === 'player2') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const coords = getInternalCoords(e.clientX, e.clientY, rect);

    // Verify if player is clicking near the striker to initiate aiming or repositioning
    const dx = coords.x - striker.x;
    const dy = coords.y - striker.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // If close to striker, we start aiming!
    if (dist < striker.radius + 15) {
      onUpdateStriker((prev) => ({
        ...prev,
        isAiming: true,
        dragStart: { x: striker.x, y: striker.y },
        dragCurrent: { x: striker.x, y: striker.y },
      }));
      canvas.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    // Prevent human player from dragging during computer AI's turn
    if (gameMode === 'vs_computer' && activePlayerId === 'player2') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const coords = getInternalCoords(e.clientX, e.clientY, rect);

    if (striker.isAiming && striker.dragStart) {
      // Calculate angle and power based on pull vector (slingshot-style: pull back to aim forward!)
      const dx = coords.x - striker.dragStart.x;
      const dy = coords.y - striker.dragStart.y;
      const pullDist = Math.sqrt(dx * dx + dy * dy);

      // Power scales up with drag distance (max pull is 120 pixels)
      const maxPull = 120;
      const power = Math.min(1.0, pullDist / maxPull);

      // Aim direction is opposite of drag direction (slingshot)
      const angle = Math.atan2(-dy, -dx);

      onUpdateStriker((prev) => ({
        ...prev,
        aimAngle: angle,
        aimPower: power,
        dragCurrent: coords,
      }));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (striker.isAiming && striker.dragStart && striker.dragCurrent) {
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.releasePointerCapture(e.pointerId);
      }

      // Check if power is sufficient to shoot (avoid accidental micro-drags)
      if (striker.aimPower > 0.05) {
        // Shoot! Max speed increased to 50px/frame for incredibly powerful and satisfying strikes
        const maxSpeed = 50;
        const speed = striker.aimPower * maxSpeed;
        const vx = Math.cos(striker.aimAngle) * speed;
        const vy = Math.sin(striker.aimAngle) * speed;

        onShoot(vx, vy);
      } else {
        // Reset aiming state
        onUpdateStriker((prev) => ({
          ...prev,
          isAiming: false,
          aimPower: 0,
          dragStart: null,
          dragCurrent: null,
        }));
      }
    }
  };

  // Generate beautiful dark luxury slate pattern on canvas dynamically
  const drawElegantDarkPattern = (ctx: CanvasRenderingContext2D) => {
    ctx.save();
    // Elegant Dark luxury matte radial background gradient
    const gradient = ctx.createRadialGradient(
      BOARD_SIZE / 2, BOARD_SIZE / 2, 50,
      BOARD_SIZE / 2, BOARD_SIZE / 2, BOARD_SIZE * 0.75
    );
    gradient.addColorStop(0, '#252833'); // Elegant dark blue-slate core
    gradient.addColorStop(1, '#15181E'); // Matte deep dark outer surface
    ctx.fillStyle = gradient;
    ctx.fillRect(CUSHION_WIDTH, CUSHION_WIDTH, BOARD_SIZE - CUSHION_WIDTH * 2, BOARD_SIZE - CUSHION_WIDTH * 2);

    // Subtle dark high-tech matte concentric rings
    ctx.lineWidth = 1;
    for (let r = 90; r < BOARD_SIZE; r += 60) {
      ctx.strokeStyle = `rgba(212, 175, 55, ${0.04 - (r / BOARD_SIZE) * 0.02})`;
      ctx.beginPath();
      ctx.arc(BOARD_SIZE / 2, BOARD_SIZE / 2, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  };

  // Canvas drawing effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, BOARD_SIZE, BOARD_SIZE);

    // 1. Draw outer cushion boundary (Elegant Dark background backdrop #0A0B0E)
    ctx.fillStyle = '#0A0B0E';
    ctx.fillRect(0, 0, BOARD_SIZE, BOARD_SIZE);

    // 2. Draw procedural premium dark center board
    drawElegantDarkPattern(ctx);

    // 3. Draw Board Markings (Golden elegant lines)
    ctx.save();

    const centerX = BOARD_SIZE / 2;
    const centerY = BOARD_SIZE / 2;

    // Central thin amber circle (outer ring)
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 48, 0, Math.PI * 2);
    ctx.stroke();

    // Central thin gold circle
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 40, 0, Math.PI * 2);
    ctx.stroke();

    // Inner gold circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, 15, 0, Math.PI * 2);
    ctx.stroke();

    // 4. Draw diagonal arrows guiding the corners
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.15)';
    ctx.lineWidth = 1.2;
    const arrowOffsets = [
      { dx: -1, dy: -1 },
      { dx: 1, dy: -1 },
      { dx: -1, dy: 1 },
      { dx: 1, dy: 1 },
    ];
    arrowOffsets.forEach((dir) => {
      ctx.beginPath();
      // Start near the center ring
      ctx.moveTo(centerX + dir.dx * 55, centerY + dir.dy * 55);
      // Extend towards pockets
      ctx.lineTo(centerX + dir.dx * 180, centerY + dir.dy * 180);
      ctx.stroke();

      // Mini-arrowhead ticks at the ends
      ctx.beginPath();
      ctx.arc(centerX + dir.dx * 180, centerY + dir.dy * 180, 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(212, 175, 55, 0.3)';
      ctx.fill();
    });

    // 5. Draw Baselines on all 4 sides
    // A baseline is a double line centered parallel to the cushions.
    // Length: from BASELINE_LEFT_X to BASELINE_RIGHT_X
    // Bottom baseline is at BASELINE_BOTTOM_Y
    const drawSideBaseline = (rotationAngle: number) => {
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(rotationAngle);
      ctx.translate(-centerX, -centerY);

      const y1 = BASELINE_BOTTOM_Y - 4;
      const y2 = BASELINE_BOTTOM_Y + 4;
      const x1 = BASELINE_LEFT_X;
      const x2 = BASELINE_RIGHT_X;

      // Draw the two baseline borders (Gold/Amber alpha)
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y1);
      ctx.moveTo(x1, y2);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Draw gold/amber circular medallions at each end of baseline
      const medallionRadius = 11;
      const drawMedallion = (mx: number, my: number) => {
        // Outer concentric circles
        ctx.fillStyle = 'rgba(212, 175, 55, 0.25)'; // Elegant Gold background
        ctx.beginPath();
        ctx.arc(mx, my, medallionRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#d4af37'; // Pure gold accent line
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(mx, my, medallionRadius - 3, 0, Math.PI * 2);
        ctx.stroke();

        // Inner gold dot
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(mx, my, 3, 0, Math.PI * 2);
        ctx.fill();
      };

      drawMedallion(x1, BASELINE_BOTTOM_Y);
      drawMedallion(x2, BASELINE_BOTTOM_Y);

      ctx.restore();
    };

    // Draw the 4 identical baselines (rotated by 0, 90, 180, 270 degrees)
    drawSideBaseline(0);
    drawSideBaseline(Math.PI / 2);
    drawSideBaseline(Math.PI);
    drawSideBaseline(-Math.PI / 2);

    ctx.restore();

    // 6. Draw 4 Pockets at the corners (Pocket: radial-gradient #050505 to #121212)
    POCKETS.forEach((p, idx) => {
      // Outer brass/wooden border ring
      ctx.save();
      const shadowGradient = ctx.createRadialGradient(p.x, p.y, p.radius - 2, p.x, p.y, p.radius + 8);
      shadowGradient.addColorStop(0, '#050505');
      shadowGradient.addColorStop(0.5, '#121212');
      shadowGradient.addColorStop(0.85, '#2A2D35'); // Matching matte outer rim
      shadowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = shadowGradient;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 8, 0, Math.PI * 2);
      ctx.fill();

      // Deep, pitch-black hollow center
      ctx.fillStyle = '#050505';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();

      // Inner shadow inside the pocket
      const pocketInShadow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.radius);
      pocketInShadow.addColorStop(0, 'rgba(0, 0, 0, 0)');
      pocketInShadow.addColorStop(1, 'rgba(0, 0, 0, 0.95)');
      ctx.fillStyle = pocketInShadow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });

    // 7. Draw the thick premium borders (Cushions in carbon/slate color)
    ctx.save();
    ctx.lineWidth = CUSHION_WIDTH;
    ctx.strokeStyle = '#15181E'; // Dark slate outer wood
    ctx.strokeRect(CUSHION_WIDTH / 2, CUSHION_WIDTH / 2, BOARD_SIZE - CUSHION_WIDTH, BOARD_SIZE - CUSHION_WIDTH);

    // Inner dark golden cushion edge lines (the rebound face)
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#2A2D35'; // Cushion rebounding face
    ctx.strokeRect(CUSHION_WIDTH - 2, CUSHION_WIDTH - 2, BOARD_SIZE - CUSHION_WIDTH * 2 + 4, BOARD_SIZE - CUSHION_WIDTH * 2 + 4);

    ctx.lineWidth = 1;
    ctx.strokeStyle = '#ffd700'; // Pure gold line highlight
    ctx.strokeRect(CUSHION_WIDTH - 4, CUSHION_WIDTH - 4, BOARD_SIZE - CUSHION_WIDTH * 2 + 8, BOARD_SIZE - CUSHION_WIDTH * 2 + 8);

    // Outer bumper frame (border-[#2A2D35])
    ctx.strokeStyle = '#2A2D35';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, BOARD_SIZE - 6, BOARD_SIZE - 6);

    ctx.restore();

    // 8. Draw Coins on Board (Sorted so Queen is always on top)
    const sortedCoins = [...coins].sort((a, b) => {
      if (a.color === 'red') return 1;
      if (b.color === 'red') return -1;
      return 0;
    });

    sortedCoins.forEach((c) => {
      if (c.isPocketed && c.scale <= 0.05) return;

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);

      // Shadow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = 5;
      ctx.shadowOffsetX = 1.5;
      ctx.shadowOffsetY = 2.5;

      // Draw actual coin visual styles
      if (c.color === 'white') {
        // White Coin (Beautiful Ivory Shading #F8F8F8)
        const radGrad = ctx.createRadialGradient(-2, -2, 1, 0, 0, c.radius);
        radGrad.addColorStop(0, '#FFFFFF'); // Glare
        radGrad.addColorStop(0.3, '#F8F8F8'); // Cream body
        radGrad.addColorStop(0.85, '#DCDCDC'); // Shadow
        radGrad.addColorStop(1, '#B0B0B0'); // Rim
        ctx.fillStyle = radGrad;
        ctx.beginPath();
        ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
        ctx.fill();

        // Standard circular carvings/grooves on carrom coins
        ctx.shadowBlur = 0; // Disable shadow for inner lines
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.strokeStyle = '#808080';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, c.radius - 4, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, c.radius - 8, 0, Math.PI * 2);
        ctx.stroke();

        // Metallic center brass pin
        ctx.fillStyle = '#cc9933';
        ctx.beginPath();
        ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
        ctx.fill();

      } else if (c.color === 'black') {
        // Black Coin (Matte Charcoal #222222 with border #333)
        const radGrad = ctx.createRadialGradient(-2, -2, 1, 0, 0, c.radius);
        radGrad.addColorStop(0, '#444444'); // Glare
        radGrad.addColorStop(0.3, '#222222'); // Body
        radGrad.addColorStop(0.9, '#181818'); // Shadow
        radGrad.addColorStop(1, '#0F0F0F'); // Dark rim
        ctx.fillStyle = radGrad;
        ctx.beginPath();
        ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
        ctx.fill();

        // Border #333
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
        ctx.stroke();

        // Internal grooves
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(0, 0, c.radius - 4, 0, Math.PI * 2);
        ctx.stroke();

        // Metallic center pin
        ctx.fillStyle = '#888888';
        ctx.beginPath();
        ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
        ctx.fill();

      } else if (c.color === 'red') {
        // Red Queen (Elegant crimson-cherry #FF2D55)
        const radGrad = ctx.createRadialGradient(-2, -2, 1, 0, 0, c.radius);
        radGrad.addColorStop(0, '#FF5E7E'); // Magenta/cherry glare
        radGrad.addColorStop(0.4, '#FF2D55'); // Cherry queen base
        radGrad.addColorStop(0.85, '#B31432'); // Deep shadow
        radGrad.addColorStop(1, '#7A0016'); // Border rim
        ctx.fillStyle = radGrad;
        ctx.beginPath();
        ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
        ctx.fill();

        // Royal gold geometric pattern lines
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, c.radius - 4, 0, Math.PI * 2);
        ctx.stroke();

        // Tiny star pattern inside
        ctx.beginPath();
        ctx.arc(0, 0, c.radius - 8, 0, Math.PI * 2);
        ctx.stroke();

        // Gold core center pin
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });

    // 9. Draw Striker (Striker: Gold gradient: linear-gradient 135deg, #FFD700 0%, #B8860B 100%)
    if (!striker.isPocketed) {
      ctx.save();
      ctx.translate(striker.x, striker.y);

      // Shadow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 2.5;
      ctx.shadowOffsetY = 3.5;

      const radGrad = ctx.createRadialGradient(-3, -3, 2, 0, 0, striker.radius);
      radGrad.addColorStop(0, '#FFF5B8'); // Gold Glare
      radGrad.addColorStop(0.3, '#FFD700'); // Pure golden yellow
      radGrad.addColorStop(0.8, '#B8860B'); // Dark goldenrod
      radGrad.addColorStop(1, '#705305'); // Deep metallic bronze edge
      ctx.fillStyle = radGrad;
      ctx.beginPath();
      ctx.arc(0, 0, striker.radius, 0, Math.PI * 2);
      ctx.fill();

      // Golden detailing / internal design
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;

      // Dark brown/bronze inner ring
      ctx.strokeStyle = '#5c4308';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, striker.radius - 6, 0, Math.PI * 2);
      ctx.stroke();

      // Sparkly white inner highlight ring
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(0, 0, striker.radius - 11, 0, Math.PI * 2);
      ctx.stroke();

      // Gold center core pin
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#B8860B';
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // 10. Draw Aiming Guideline and Power indicator (using Amber/Gold accent line)
    if (striker.isAiming && striker.dragStart && striker.dragCurrent) {
      ctx.save();
      
      // Draw dotted aiming path extending FORWARD
      const maxGuideLength = 250;
      const length = striker.aimPower * maxGuideLength;
      const targetX = striker.x + Math.cos(striker.aimAngle) * length;
      const targetY = striker.y + Math.sin(striker.aimAngle) * length;

      ctx.strokeStyle = 'rgba(255, 215, 0, 0.7)'; // Warm gold guideline
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(striker.x, striker.y);
      ctx.lineTo(targetX, targetY);
      ctx.stroke();

      // Draw subtle solid guiding path extending full-board
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.15)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 12]);
      ctx.beginPath();
      ctx.moveTo(striker.x, striker.y);
      ctx.lineTo(striker.x + Math.cos(striker.aimAngle) * 450, striker.y + Math.sin(striker.aimAngle) * 450);
      ctx.stroke();

      // Draw dynamic Glowing Tension/Power Arrow
      ctx.restore();
      ctx.save();
      ctx.shadowBlur = 8;
      // Gold/Amber glow colors
      const powerColor = striker.aimPower < 0.4 
        ? '#FFD700' 
        : striker.aimPower < 0.75 
          ? '#FFA500' 
          : '#FF2D55';
      ctx.shadowColor = powerColor;
      ctx.strokeStyle = powerColor;
      ctx.fillStyle = powerColor;
      ctx.lineWidth = 4;

      const pullX = striker.x - Math.cos(striker.aimAngle) * (striker.aimPower * 65);
      const pullY = striker.y - Math.sin(striker.aimAngle) * (striker.aimPower * 65);

      ctx.beginPath();
      ctx.moveTo(striker.x, striker.y);
      ctx.lineTo(pullX, pullY);
      ctx.stroke();

      const headlen = 8;
      const dragAngle = Math.atan2(pullY - striker.y, pullX - striker.x);
      ctx.beginPath();
      ctx.moveTo(pullX, pullY);
      ctx.lineTo(pullX - headlen * Math.cos(dragAngle - Math.PI / 6), pullY - headlen * Math.sin(dragAngle - Math.PI / 6));
      ctx.lineTo(pullX - headlen * Math.cos(dragAngle + Math.PI / 6), pullY - headlen * Math.sin(dragAngle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

  }, [coins, striker, gamePhase]);

  // Player details helper
  const activePlayerName = useMemo(() => {
    return activePlayerId === 'player1' ? player1.name : player2.name;
  }, [activePlayerId, player1, player2]);

  return (
    <div className="flex flex-col items-center w-full relative">
      {/* Visual Game Stage Wrapper */}
      <div 
        ref={containerRef} 
        className="w-full flex justify-center items-center select-none"
        style={{ touchAction: 'none' }} // Crucial to prevent standard scroll gestures during dragging!
      >
        <div className="relative shadow-2xl rounded-3xl overflow-hidden bg-[#0F1116] border-4 border-[#2A2D35] p-1.5 md:p-2.5">
          <canvas
            ref={canvasRef}
            id="carrom_canvas"
            width={BOARD_SIZE}
            height={BOARD_SIZE}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="cursor-crosshair block rounded-2xl"
            style={{
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
            }}
          />

          {/* Aim/Power floating HUD overlay */}
          {striker.isAiming && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-[#15181E]/95 border border-amber-500/40 text-[#E0E0E0] px-3.5 py-1.5 rounded-full flex items-center gap-3 shadow-lg text-xs font-mono select-none">
              <span className="text-amber-500 font-semibold">AIMING:</span>
              <span>{(striker.aimPower * 100).toFixed(0)}% POWER</span>
              <div className="w-16 h-2 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
                <div 
                  className="h-full rounded-full transition-all duration-75"
                  style={{
                    width: `${striker.aimPower * 100}%`,
                    backgroundColor: striker.aimPower < 0.4 ? '#FFD700' : striker.aimPower < 0.75 ? '#FFA500' : '#FF2D55',
                    boxShadow: '0 0 4px currentColor'
                  }}
                />
              </div>
            </div>
          )}

          {/* Guide Note overlays */}
          {gamePhase === 'setup' && (
            <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-xs text-white px-4 py-1.5 rounded-full text-xs font-sans select-none border border-white/10 text-center animate-pulse pointer-events-none">
              {gameMode === 'vs_computer' && activePlayerId === 'player2' ? (
                <span>🤖 Jerry (AI) is calculating trajectory...</span>
              ) : (
                <span>🎯 Drag Slider below, then **pull back from Striker** to aim!</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

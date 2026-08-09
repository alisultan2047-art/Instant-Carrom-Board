/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useTransition } from 'react';
import { Header } from './components/Header';
import { CarromBoard } from './components/CarromBoard';
import { BottomControls } from './components/BottomControls';
import { ChatPopup } from './components/ChatPopup';
import { MenuPopup } from './components/MenuPopup';
import { Avatar } from './components/Avatar';
import { ProfileSelector } from './components/ProfileSelector';
import { Coin, StrikerState, Player, GamePhase, GameRulesState, ChatMessage, CoinColor, GameMode } from './types';
import { 
  getInitialCoins, 
  getInitialStriker, 
  applyFriction, 
  handleWallCollisions, 
  updatePocketing, 
  resolveCircleCollision,
  BASELINE_BOTTOM_Y,
  BOARD_SIZE,
  BASELINE_LEFT_X,
  BASELINE_RIGHT_X,
  CUSHION_WIDTH
} from './game/physics';
import { resolveTurn, checkGameOver, returnCoinToCenter } from './game/rules';
import { carromAudio } from './game/audio';

export default function App() {
  const [, startTransition] = useTransition();

  // Players State
  const [player1, setPlayer1] = useState<Player>({
    id: 'player1',
    name: 'Elle',
    avatar: 'glasses_boy',
    coinColor: 'white',
    score: 0,
    totalScore: 0,
    starCount: 26,
  });

  const [player2, setPlayer2] = useState<Player>({
    id: 'player2',
    name: 'Jerry',
    avatar: 'hat_man',
    coinColor: 'black',
    score: 0,
    totalScore: 0,
    starCount: 31,
  });

  // Game Mode Settings
  const [gameMode, setGameMode] = useState<GameMode>('vs_computer');
  const [showModeModal, setShowModeModal] = useState<boolean>(true);

  // Game Engine / Board States
  const [coins, setCoins] = useState<Coin[]>(() => getInitialCoins());
  const [striker, setStriker] = useState<StrikerState>(() => getInitialStriker('player1', 'vs_computer'));
  const [gamePhase, setGamePhase] = useState<GamePhase>('setup');
  
  const [rules, setRules] = useState<GameRulesState>({
    currentTurn: 'player1',
    queenStatus: 'on_board',
    queenPocketedBy: null,
    coinsPocketedThisTurn: [],
    strikerFoulThisTurn: false,
    firstHitColor: null,
    statusMessage: 'Elle starts! Position striker and aim.',
    foulType: 'none',
    isQueenCoverTurn: false,
  });

  // Banter / Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // AI memory of last shots & tactical adjustments to keep the gameplay fresh
  const aiMemoryRef = useRef<{
    lastShotPercentX: number | null;
    lastTargetId: string | null;
    consecutiveMisses: number;
    hasGreeted: boolean;
  }>({
    lastShotPercentX: null,
    lastTargetId: null,
    consecutiveMisses: 0,
    hasGreeted: false,
  });

  // Status Announcement / overlay banner message
  const [bannerMsg, setBannerMsg] = useState<string | null>('Match Started! Elle\'s Turn');
  const [showWinnerModal, setShowWinnerModal] = useState(false);
  const [winner, setWinner] = useState<Player | null>(null);
  const [winReason, setWinReason] = useState('');

  // Custom Player Name & Avatar States
  const [customP1Name, setCustomP1Name] = useState<string>('Elle');
  const [customP2Name, setCustomP2Name] = useState<string>('Jerry');
  const [customP1Avatar, setCustomP1Avatar] = useState<string>('glasses_boy');
  const [customP2Avatar, setCustomP2Avatar] = useState<string>('hat_man');

  const handleUpdateP1Name = (name: string) => {
    setCustomP1Name(name);
    setPlayer1((prev) => ({ ...prev, name: name.trim() || 'Elle' }));
  };

  const handleUpdateP2Name = (name: string) => {
    setCustomP2Name(name);
    setPlayer2((prev) => ({ ...prev, name: name.trim() || 'Jerry' }));
  };

  const handleUpdateP1Avatar = (avatarId: string) => {
    setCustomP1Avatar(avatarId);
    setPlayer1((prev) => ({ ...prev, avatar: avatarId }));
  };

  const handleUpdateP2Avatar = (avatarId: string) => {
    setCustomP2Avatar(avatarId);
    setPlayer2((prev) => ({ ...prev, avatar: avatarId }));
  };

  // Turn Timer State (10 seconds)
  const [turnTimeLeft, setTurnTimeLeft] = useState<number>(10);

  // Physics animation loop refs
  const requestRef = useRef<number | null>(null);
  const phaseRef = useRef<GamePhase>('setup');
  const coinsRef = useRef<Coin[]>(coins);
  const strikerRef = useRef<StrikerState>(striker);
  const rulesRef = useRef<GameRulesState>(rules);
  const player1Ref = useRef<Player>(player1);
  const player2Ref = useRef<Player>(player2);
  const gameModeRef = useRef<GameMode>(gameMode);

  // Keep refs in sync for the high-frequency physics loops and timer handlers
  useEffect(() => {
    coinsRef.current = coins;
  }, [coins]);

  useEffect(() => {
    strikerRef.current = striker;
  }, [striker]);

  useEffect(() => {
    rulesRef.current = rules;
  }, [rules]);

  useEffect(() => {
    phaseRef.current = gamePhase;
  }, [gamePhase]);

  useEffect(() => {
    player1Ref.current = player1;
  }, [player1]);

  useEffect(() => {
    player2Ref.current = player2;
  }, [player2]);

  useEffect(() => {
    gameModeRef.current = gameMode;
  }, [gameMode]);

  // Clean up floating banter bubble text after 3.5 seconds
  useEffect(() => {
    if (chatMessages.length === 0) return;
    const latest = chatMessages[chatMessages.length - 1];
    const timer = setTimeout(() => {
      setChatMessages((prev) => prev.filter((m) => m.id !== latest.id));
    }, 3500);
    return () => clearTimeout(timer);
  }, [chatMessages]);

  // Clean up banner overlays after 3 seconds
  useEffect(() => {
    if (!bannerMsg) return;
    const timer = setTimeout(() => {
      setBannerMsg(null);
    }, 3000);
    return () => clearTimeout(timer);
  }, [bannerMsg]);

  // Restart match completely
  const handleRestart = () => {
    startTransition(() => {
      setPlayer1(p => ({ ...p, score: 0, totalScore: 0 }));
      setPlayer2(p => ({ ...p, score: 0, totalScore: 0 }));
      setShowModeModal(true);
      setShowWinnerModal(false);
      setWinner(null);
      setChatMessages([]);
      // Reset AI memory
      aiMemoryRef.current = {
        lastShotPercentX: null,
        lastTargetId: null,
        consecutiveMisses: 0,
        hasGreeted: false,
      };
    });
  };

  // Set selected game mode and initialize match
  const handleSelectMode = (mode: GameMode) => {
    const p1Name = customP1Name.trim() || 'Elle';
    let p2Name = customP2Name.trim() || 'Jerry';
    if (mode === 'vs_computer') {
      p2Name = p2Name.endsWith('(AI)') ? p2Name : `${p2Name} (AI)`;
    }

    startTransition(() => {
      setGameMode(mode);
      setPlayer1(prev => ({
        ...prev,
        name: p1Name,
        avatar: customP1Avatar,
      }));
      setPlayer2(prev => ({
        ...prev,
        name: p2Name,
        avatar: mode === 'vs_computer' ? (customP2Avatar === 'hat_man' ? 'robot_ai' : customP2Avatar) : customP2Avatar,
      }));
      setCoins(getInitialCoins());
      setStriker(getInitialStriker('player1', mode));
      setRules({
        currentTurn: 'player1',
        queenStatus: 'on_board',
        queenPocketedBy: null,
        coinsPocketedThisTurn: [],
        strikerFoulThisTurn: false,
        firstHitColor: null,
        statusMessage: `${p1Name} starts! Position striker and aim.`,
        foulType: 'none',
        isQueenCoverTurn: false,
      });
      setGamePhase('setup');
      setBannerMsg(`Match Started! ${p1Name}'s Turn`);
      setTurnTimeLeft(10);
      setShowModeModal(false);
      carromAudio.playTick();
      // Reset AI memory
      aiMemoryRef.current = {
        lastShotPercentX: null,
        lastTargetId: null,
        consecutiveMisses: 0,
        hasGreeted: false,
      };
    });
  };

  // Launch the physics continuous simulation (sub-stepping loop)
  const handleShoot = (vx: number, vy: number) => {
    if (gamePhase !== 'setup' && gamePhase !== 'sliding' && gamePhase !== 'aiming') return;

    setGamePhase('rolling');
    setStriker((prev) => ({
      ...prev,
      isAiming: false,
      vx,
      vy,
    }));
  };

  // Turn timeout handler - passes the turn to the other player when 10 seconds runs out
  const handleTurnTimeout = () => {
    const activeRules = rulesRef.current;
    const activeP1 = player1Ref.current;
    const activeP2 = player2Ref.current;
    const activeMode = gameModeRef.current;

    const nextTurn = activeRules.currentTurn === 'player1' ? 'player2' : 'player1';
    const nextPlayerName = nextTurn === 'player1' ? activeP1.name : activeP2.name;

    // Reset striker for next player
    setStriker(getInitialStriker(nextTurn, activeMode));
    
    setRules((prev) => ({
      ...prev,
      currentTurn: nextTurn,
      statusMessage: `Time's up! Turn passed to ${nextPlayerName}.`,
      coinsPocketedThisTurn: [],
      strikerFoulThisTurn: false,
    }));
    setGamePhase('setup');
    setBannerMsg(`Time's up! ${nextPlayerName}'s Turn`);
    carromAudio.playFoul();
  };

  // Reset turn timer when turn changes or when phase returns to setup/sliding/aiming
  useEffect(() => {
    if (gamePhase === 'setup' || gamePhase === 'sliding' || gamePhase === 'aiming') {
      setTurnTimeLeft(10);
    }
  }, [rules.currentTurn, gamePhase]);

  // Turn timer countdown effect
  useEffect(() => {
    if (showModeModal || showWinnerModal) return;
    if (gamePhase !== 'setup' && gamePhase !== 'sliding' && gamePhase !== 'aiming') return;

    const timer = setInterval(() => {
      setTurnTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Pass turn!
          handleTurnTimeout();
          return 0;
        }
        // Play tick sound if 3 seconds or fewer are left to warn the active player
        if (prev <= 4) {
          carromAudio.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gamePhase, rules.currentTurn, showModeModal, showWinnerModal]);

  // Physics update step
  const updatePhysics = () => {
    if (phaseRef.current !== 'rolling') return;

    let currentStriker = { ...strikerRef.current };
    let currentCoins = coinsRef.current.map((c) => ({ ...c }));
    let pocketedThisFrame: CoinColor[] = [];
    let firstHitThisFrame: CoinColor | null = rulesRef.current.firstHitColor;

    // Sub-stepping for precise physics integration without tunnel overlaps
    const SUB_STEPS = 4;
    const dt = 1.0 / SUB_STEPS;

    for (let step = 0; step < SUB_STEPS; step++) {
      // 1. Update striker movement
      if (!currentStriker.isPocketed) {
        currentStriker.x += currentStriker.vx * dt;
        currentStriker.y += currentStriker.vy * dt;
        handleWallCollisions(currentStriker);
        
        const pocketed = updatePocketing(currentStriker, dt);
        if (pocketed) {
          pocketedThisFrame.push('striker');
        }
      }

      // 2. Update all active coins
      currentCoins.forEach((c) => {
        if (c.isPocketed) return;

        c.x += c.vx * dt;
        c.y += c.vy * dt;
        handleWallCollisions(c);

        const pocketed = updatePocketing(c, dt);
        if (pocketed) {
          pocketedThisFrame.push(c.color);
        }

        // Striker to Coin collision
        if (!currentStriker.isPocketed) {
          const res = resolveCircleCollision(currentStriker, c);
          if (res.hit && !firstHitThisFrame) {
            firstHitThisFrame = c.color;
          }
        }
      });

      // 3. Coin-to-Coin Collisions
      for (let i = 0; i < currentCoins.length; i++) {
        const c1 = currentCoins[i];
        if (c1.isPocketed) continue;

        for (let j = i + 1; j < currentCoins.length; j++) {
          const c2 = currentCoins[j];
          if (c2.isPocketed) continue;

          resolveCircleCollision(c1, c2);
        }
      }

      // 4. Apply sliding friction to damp speeds
      if (!currentStriker.isPocketed) {
        applyFriction(currentStriker);
      }
      currentCoins.forEach((c) => {
        if (!c.isPocketed) {
          applyFriction(c);
        }
      });
    }

    // Check if motion has ceased entirely
    let movementExists = false;
    if (!currentStriker.isPocketed && (currentStriker.vx !== 0 || currentStriker.vy !== 0)) {
      movementExists = true;
    }
    if (!movementExists) {
      movementExists = currentCoins.some((c) => !c.isPocketed && (c.vx !== 0 || c.vy !== 0));
    }

    // Sync updates to React states incrementally
    startTransition(() => {
      setStriker(currentStriker);
      setCoins(currentCoins);
    });

    if (pocketedThisFrame.length > 0 || firstHitThisFrame !== rulesRef.current.firstHitColor) {
      setRules((prev) => ({
        ...prev,
        coinsPocketedThisTurn: [...prev.coinsPocketedThisTurn, ...pocketedThisFrame],
        firstHitColor: firstHitThisFrame,
      }));
    }

    if (!movementExists) {
      // Everything came to a halt. Transition to turn resolution
      setGamePhase('turn_resolve');
    } else {
      requestRef.current = requestAnimationFrame(updatePhysics);
    }
  };

  // Launch/cancel requestAnimationFrame loop
  useEffect(() => {
    if (gamePhase === 'rolling') {
      requestRef.current = requestAnimationFrame(updatePhysics);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gamePhase]);

  // Turn resolution rules evaluator
  useEffect(() => {
    if (gamePhase !== 'turn_resolve') return;

    const strikerPocketed = striker.isPocketed;
    const hitCoins = rules.firstHitColor ? [rules.firstHitColor] : [];

    const {
      nextPhase,
      coinsToReturn: returnedColors,
      updatedRules,
      updatedP1,
      updatedP2,
    } = resolveTurn(coins, rules, player1, player2, strikerPocketed, hitCoins);

    // Update returned coins (penalties or failed queen covers)
    let modifiedCoins = [...coins];
    returnedColors.forEach((color) => {
      const returnedCoinObj = returnCoinToCenter(modifiedCoins, color);
      modifiedCoins.push(returnedCoinObj);
    });

    // Check game over
    const status = checkGameOver(modifiedCoins, updatedRules, updatedP1, updatedP2);

    // Who was playing before resolving?
    const whoPlayed = rules.currentTurn;
    const isJerryTurn = gameMode === 'vs_computer' && whoPlayed === 'player2';

    if (isJerryTurn) {
      const pocketedBlackCount = rules.coinsPocketedThisTurn.filter(c => c === 'black').length;
      const pocketedWhiteCount = rules.coinsPocketedThisTurn.filter(c => c === 'white').length;
      const pocketedQueen = rules.coinsPocketedThisTurn.includes('red');
      const isFoul = strikerPocketed;

      let msg = '';
      if (isFoul) {
        const foulMsgs = [
          "Ah! Scratch... the board friction got me there.",
          "Whoops! Too much power, pocketed my own striker...",
          "Okay, that foul was definitely NOT in my calculations...",
          "Foul! Let me readjust my friction constants."
        ];
        msg = foulMsgs[Math.floor(Math.random() * foulMsgs.length)];
        aiMemoryRef.current.consecutiveMisses++;
      } else if (pocketedQueen && updatedRules.queenStatus === 'covered') {
        const queenMsgs = [
          "Yes! The Queen is mine and covered perfectly! 👑",
          "Calculated to perfection. The Queen has been claimed!",
          "And that's how you cover the Queen, Elle!"
        ];
        msg = queenMsgs[Math.floor(Math.random() * queenMsgs.length)];
        aiMemoryRef.current.consecutiveMisses = 0;
      } else if (pocketedQueen) {
        msg = "The Queen is mine! Now I just need to cover it on my next shot.";
        aiMemoryRef.current.consecutiveMisses = 0;
      } else if (pocketedBlackCount > 0) {
        const pocketMsgs = [
          "Boom! Clean cut shot. 🎯",
          "Like a glove! Jerry scores.",
          "Strategic precision. Another black coin down!",
          "Yes! Pinned that one right into the corner."
        ];
        msg = pocketMsgs[Math.floor(Math.random() * pocketMsgs.length)];
        aiMemoryRef.current.consecutiveMisses = 0;
      } else if (pocketedWhiteCount > 0) {
        msg = "Oops, I didn't mean to help you by pocketing a white coin! 😂";
        aiMemoryRef.current.consecutiveMisses++;
      } else {
        // Miss
        const missMsgs = [
          "A bit too thick on the contact. Your turn, Elle!",
          "Strategic layout adjustment. Let's see how you handle this cluster!",
          "Ah, the cushion bounce was 2% faster than expected.",
          "I'll let you have a turn, Elle. Enjoy it while it lasts! 😉",
          "Slightly off. Just calibrating my vectors!"
        ];
        msg = missMsgs[Math.floor(Math.random() * missMsgs.length)];
        aiMemoryRef.current.consecutiveMisses++;
      }

      if (msg) {
        const aiMessage: ChatMessage = {
          id: `${Date.now()}_jerry_resolve`,
          sender: 'player2',
          text: msg,
          createdAt: Date.now(),
        };
        setChatMessages(prev => [...prev, aiMessage]);
      }
    }

    startTransition(() => {
      setPlayer1(updatedP1);
      setPlayer2(updatedP2);
      setCoins(modifiedCoins);
      
      // Reset striker position back to correct baseline center based on player and game mode
      setStriker(getInitialStriker(updatedRules.currentTurn, gameMode));

      if (status.isOver) {
        setWinner(status.winner);
        setWinReason(status.reason);
        setGamePhase('game_over');
        setShowWinnerModal(true);
        carromAudio.playWin();
      } else {
        setRules(updatedRules);
        setGamePhase(nextPhase);

        // Display brief status update overlay banner
        setBannerMsg(updatedRules.statusMessage);
      }
    });

  }, [gamePhase, gameMode]);

  // Computer AI shot planning and execution (Jerry 2.0 - highly competent, human-like slider, aim-wobble, & adaptive memory)
  useEffect(() => {
    if (gameMode !== 'vs_computer' || rules.currentTurn !== 'player2' || showModeModal || showWinnerModal) return;
    if (gamePhase !== 'setup' && gamePhase !== 'sliding') return;

    let isCancelled = false;

    // Greeting or planning banter at turn start
    if (!aiMemoryRef.current.hasGreeted) {
      aiMemoryRef.current.hasGreeted = true;
      setTimeout(() => {
        if (isCancelled) return;
        const greetMessage: ChatMessage = {
          id: `${Date.now()}_jerry_greet`,
          sender: 'player2',
          text: "Hello, Elle! Let the ultimate carrom match begin. 🤖⚔️👧",
          createdAt: Date.now(),
        };
        setChatMessages(prev => [...prev, greetMessage]);
      }, 400);
    } else if (Math.random() < 0.4) {
      setTimeout(() => {
        if (isCancelled) return;
        const banterOptions = [
          "Let me scan the board for the optimal vector... 🔍",
          "Calculated a clean angle. Prepare yourself!",
          "I see a high-probability pocket path.",
          "Time for some aggressive tactical play! 🎯",
          "Adjusting striker alignment variables."
        ];
        const banterMsg = banterOptions[Math.floor(Math.random() * banterOptions.length)];
        const aiBanter: ChatMessage = {
          id: `${Date.now()}_jerry_plan`,
          sender: 'player2',
          text: banterMsg,
          createdAt: Date.now(),
        };
        setChatMessages(prev => [...prev, aiBanter]);
      }, 500);
    }

    const planCompetitiveAIShot = () => {
      const activeCoins = coins.filter(c => !c.isPocketed);
      if (activeCoins.length === 0) return null;

      const candidates: Array<{
        sx: number;
        targetPercentX: number;
        angle: number;
        power: number;
        score: number;
        description: string;
      }> = [];

      const strikerRadius = 18;
      const coinRadius = 15;
      const sumRadii = strikerRadius + coinRadius; // 33
      const sy = 95; // Jerry's top baseline Y

      const getDist = (x1: number, y1: number, x2: number, y2: number) => {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
      };

      const isInPlayableArea = (x: number, y: number) => {
        const minVal = CUSHION_WIDTH + coinRadius;
        const maxVal = BOARD_SIZE - CUSHION_WIDTH - coinRadius;
        return x >= minVal && x <= maxVal && y >= minVal && y <= maxVal;
      };

      const distToSegment = (px: number, py: number, ax: number, ay: number, bx: number, by: number) => {
        const dx = bx - ax;
        const dy = by - ay;
        const lenSq = dx * dx + dy * dy;
        if (lenSq === 0) return getDist(px, py, ax, ay);
        let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
        t = Math.max(0, Math.min(1, t));
        return getDist(px, py, ax + t * dx, ay + t * dy);
      };

      const pockets = [
        { x: CUSHION_WIDTH + 8, y: CUSHION_WIDTH + 8, name: 'Top-Left' },
        { x: BOARD_SIZE - CUSHION_WIDTH - 8, y: CUSHION_WIDTH + 8, name: 'Top-Right' },
        { x: CUSHION_WIDTH + 8, y: BOARD_SIZE - CUSHION_WIDTH - 8, name: 'Bottom-Left' },
        { x: BOARD_SIZE - CUSHION_WIDTH - 8, y: BOARD_SIZE - CUSHION_WIDTH - 8, name: 'Bottom-Right' },
      ];

      // Highly precise continuous search (45 steps across baseline instead of 15)
      const strikerSteps = 45;
      const rangeWidth = BASELINE_RIGHT_X - BASELINE_LEFT_X;

      for (let i = 0; i <= strikerSteps; i++) {
        const targetPercentX = i / strikerSteps;
        const sx = BASELINE_LEFT_X + targetPercentX * rangeWidth;

        for (const coin of activeCoins) {
          let basePriority = 10;
          if (coin.color === 'black') {
            basePriority = 100;
          } else if (coin.color === 'red') {
            basePriority = 150; // Red queen is premium target!
          } else if (coin.color === 'white') {
            basePriority = 15; // Avoid opponent's coins unless we can use them
          }

          // A. Evaluate Direct Pocket Shots
          for (const pocket of pockets) {
            const dcpX = pocket.x - coin.x;
            const dcpY = pocket.y - coin.y;
            const distCP = getDist(coin.x, coin.y, pocket.x, pocket.y);
            if (distCP === 0) continue;

            const dirCP_x = dcpX / distCP;
            const dirCP_y = dcpY / distCP;

            // Contact point on coin's boundary opposite to the pocket
            const contactX = coin.x - dirCP_x * sumRadii;
            const contactY = coin.y - dirCP_y * sumRadii;

            const distSC = getDist(sx, sy, contactX, contactY);
            if (distSC < 20) continue;

            const dxSC = contactX - sx;
            const dySC = contactY - sy;
            const angle = Math.atan2(dySC, dxSC);

            // Since Jerry shoots from top, shot vector must go downwards
            if (dySC <= 0) continue;

            // Contact point must be on board
            if (!isInPlayableArea(contactX, contactY)) continue;

            // Cut Angle check (alignment)
            const dirSC_x = dxSC / distSC;
            const dirSC_y = dySC / distSC;
            const dotProduct = dirSC_x * dirCP_x + dirSC_y * dirCP_y;

            // No extreme backward slice shots
            if (dotProduct < 0.2) continue;

            // Line of Sight blocker check
            let isStrikerPathBlocked = false;
            let isCoinPathBlocked = false;

            for (const other of activeCoins) {
              if (other.id === coin.id) continue;

              if (distToSegment(other.x, other.y, sx, sy, contactX, contactY) < (strikerRadius + coinRadius - 3)) {
                isStrikerPathBlocked = true;
              }
              if (distToSegment(other.x, other.y, coin.x, coin.y, pocket.x, pocket.y) < (coinRadius + coinRadius - 3)) {
                isCoinPathBlocked = true;
              }
            }

            let shotScore = basePriority;
            shotScore *= dotProduct; // Prefer direct paths

            // Distance factor (closer = more accurate)
            const totalDist = distSC + distCP;
            shotScore *= (1 - (totalDist / 1200) * 0.25);

            // Obstruction penalties
            if (isStrikerPathBlocked) shotScore *= 0.12;
            if (isCoinPathBlocked) shotScore *= 0.18;

            // Bottom pockets are much easier for top-shooting Jerry
            if (pocket.y > BOARD_SIZE / 2) {
              shotScore *= 1.35;
            }

            // Memory repetition penalty: If AI shot from a very similar position previously and missed, penalty!
            if (aiMemoryRef.current.lastShotPercentX !== null) {
              const diffPercent = Math.abs(targetPercentX - aiMemoryRef.current.lastShotPercentX);
              if (diffPercent < 0.08 && aiMemoryRef.current.consecutiveMisses > 0) {
                shotScore *= 0.65; // Highly encourage finding a different angle/position
              }
            }

            // Adaptive random human noise
            shotScore *= (0.88 + Math.random() * 0.24);

            let power = 0.52 + (totalDist / 800) * 0.42;
            power = Math.max(0.55, Math.min(0.96, power));

            candidates.push({
              sx,
              targetPercentX,
              angle,
              power,
              score: shotScore,
              description: `Direct pocket shot at ${coin.color} coin to ${pocket.name}`,
            });
          }

          // B. Evaluate Raw Aggressive Blasts (fallback or cluster breaks)
          const dxDirect = coin.x - sx;
          const dyDirect = coin.y - sy;
          const distDirect = getDist(sx, sy, coin.x, coin.y);
          if (dyDirect > 0 && distDirect > 30) {
            const angle = Math.atan2(dyDirect, dxDirect);
            let blastScore = basePriority * 0.45;

            // Distance penalty
            blastScore *= (1 - (distDirect / 600) * 0.2);

            // If coin is in center cluster area, breaking it aggressively is high priority!
            const distFromCenter = getDist(coin.x, coin.y, BOARD_SIZE / 2, BOARD_SIZE / 2);
            if (distFromCenter < 75) {
              blastScore += 75; // Highly prioritize cluster-breaker blasts!
            }

            // Adaptive aggression: if Jerry is missing, increase his urge to break the center cluster!
            if (aiMemoryRef.current.consecutiveMisses > 1) {
              blastScore += 35;
            }

            blastScore *= (0.82 + Math.random() * 0.3);

            candidates.push({
              sx,
              targetPercentX,
              angle,
              power: 0.85 + Math.random() * 0.15, // Powerful punch to scatter
              score: blastScore,
              description: `Aggressive raw blast on ${coin.color} coin`,
            });
          }
        }
      }

      candidates.sort((a, b) => b.score - a.score);
      return candidates[0] || null;
    };

    // Calculate the perfect competitive shot
    const bestShot = planCompetitiveAIShot();
    
    // Fallback if planning returned absolutely nothing
    const defaultX = BOARD_SIZE / 2;
    const defaultPercentX = (defaultX - BASELINE_LEFT_X) / (BASELINE_RIGHT_X - BASELINE_LEFT_X);
    const selectedX = bestShot ? bestShot.sx : defaultX;
    const selectedPercentX = bestShot ? bestShot.targetPercentX : defaultPercentX;
    const finalAngle = bestShot ? bestShot.angle : Math.PI / 2;
    const finalPower = bestShot ? bestShot.power : 0.7;

    // Save choice to memory to avoid repeating fails
    aiMemoryRef.current.lastShotPercentX = selectedPercentX;

    // 1. Jerry smoothly slides the striker to the target percentX (Slide animation lookalike)
    const thinkingDelay = setTimeout(() => {
      if (isCancelled) return;

      const startPercent = striker.percentX;
      const targetPercent = selectedPercentX;
      const slideSteps = 15;
      let currentSlideStep = 0;

      const slideInterval = setInterval(() => {
        if (isCancelled) {
          clearInterval(slideInterval);
          return;
        }

        currentSlideStep++;
        const t = currentSlideStep / slideSteps;
        // Ease-in-out quadratic sliding
        const easeT = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const currentPercent = startPercent + (targetPercent - startPercent) * easeT;
        const rangeWidth = BASELINE_RIGHT_X - BASELINE_LEFT_X;
        const currentX = BASELINE_LEFT_X + currentPercent * rangeWidth;

        setStriker(prev => ({
          ...prev,
          percentX: currentPercent,
          x: currentX,
        }));

        if (currentSlideStep >= slideSteps) {
          clearInterval(slideInterval);

          // 2. Start Pull-Back & Realistic Micro-Aiming (Wobble) phase
          const aimTimeout = setTimeout(() => {
            if (isCancelled) return;

            setStriker(prev => ({
              ...prev,
              isAiming: true,
              aimAngle: finalAngle,
              aimPower: 0.1,
              dragStart: { x: currentX, y: 95 },
              dragCurrent: { x: currentX, y: 95 },
            }));

            // Pull back power smoothly
            const pullSteps = 8;
            let currentPullStep = 0;
            const pullInterval = setInterval(() => {
              if (isCancelled) {
                clearInterval(pullInterval);
                return;
              }
              currentPullStep++;
              const tPull = currentPullStep / pullSteps;
              const currentPower = 0.1 + (finalPower - 0.1) * tPull;

              // Add some human-like wiggle to the aim line that decays as it locks in
              const wiggleAmp = 0.08 * (1 - tPull); // Wiggle gets smaller and smaller
              const currentAngle = finalAngle + Math.sin(currentPullStep * 1.5) * wiggleAmp;
              
              setStriker(prev => ({
                ...prev,
                aimPower: currentPower,
                aimAngle: currentAngle,
                dragCurrent: {
                  x: currentX - Math.cos(currentAngle) * (currentPower * 70),
                  y: 95 - Math.sin(currentAngle) * (currentPower * 70)
                }
              }));

              if (currentPullStep >= pullSteps) {
                clearInterval(pullInterval);
                
                // Final micro-pause before snap release (looks highly tactical!)
                const shootTimeout = setTimeout(() => {
                  if (isCancelled) return;
                  
                  const maxSpeed = 50;
                  const speed = finalPower * maxSpeed;
                  const vx = Math.cos(finalAngle) * speed;
                  const vy = Math.sin(finalAngle) * speed;

                  handleShoot(vx, vy);
                }, 300);
              }
            }, 75);

          }, 450);
        }
      }, 40);

    }, 800);

    return () => {
      isCancelled = true;
    };
  }, [gameMode, rules.currentTurn, gamePhase, showModeModal, showWinnerModal]);

  // Dispatch Quick Chat message
  const handleSendChat = (text: string) => {
    const activePlayerId = rules.currentTurn;
    const newMessage: ChatMessage = {
      id: `${Date.now()}_${Math.random()}`,
      sender: activePlayerId,
      text,
      createdAt: Date.now(),
    };
    setChatMessages((prev) => [...prev, newMessage]);
    carromAudio.playTick();
  };

  // Pre-calculate message maps for performance
  const player1Message = chatMessages.find(m => m.sender === 'player1')?.text;
  const player2Message = chatMessages.find(m => m.sender === 'player2')?.text;

  return (
    <div className="w-full min-h-screen bg-[#0A0B0E] flex flex-col justify-between items-center py-4 px-2 overflow-hidden text-[#E0E0E0] relative">
      
      {/* Decorative Outer Ambient Glows */}
      <div className="absolute top-0 left-0 w-full h-1/4 bg-radial from-[#1A1E28]/30 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-full h-1/4 bg-radial from-[#15181E]/40 to-transparent pointer-events-none" />

      {/* 1. Header (Scores & Stakes indicator) */}
      <div className="w-full relative">
        <Header 
          player1={player1} 
          player2={player2} 
          rules={rules} 
          turnTimeLeft={turnTimeLeft}
          gamePhase={gamePhase}
        />

        {/* Floating Speech banter Bubbles above player profile cards */}
        {player1Message && (
          <div className="absolute top-16 left-6 z-40 bg-[#1F2127] text-[#E0E0E0] font-sans font-bold text-xs md:text-sm px-4 py-2 rounded-2xl rounded-tl-none border border-amber-500 shadow-xl animate-bounce">
            {player1Message}
          </div>
        )}
        {player2Message && (
          <div className="absolute top-16 right-6 z-40 bg-[#1F2127] text-[#E0E0E0] font-sans font-bold text-xs md:text-sm px-4 py-2 rounded-2xl rounded-tr-none border border-amber-500 shadow-xl animate-bounce">
            {player2Message}
          </div>
        )}
      </div>

      {/* 2. Visual Carrom Board Container */}
      <div className="flex-1 w-full flex items-center justify-center py-2 md:py-4">
        <CarromBoard
          coins={coins}
          striker={striker}
          onUpdateStriker={setStriker}
          onShoot={handleShoot}
          gamePhase={gamePhase}
          activePlayerId={rules.currentTurn}
          player1={player1}
          player2={player2}
          gameMode={gameMode}
        />
      </div>

      {/* 3. Bottom controls and position slider */}
      <BottomControls
        striker={striker}
        onUpdateStriker={setStriker}
        gamePhase={gamePhase}
        onChatClick={() => setIsChatOpen(true)}
        onMenuClick={() => setIsMenuOpen(true)}
        activePlayerId={rules.currentTurn}
        gameMode={gameMode}
      />

      {/* Action / Event Alert Banner Overlay */}
      {bannerMsg && (
        <div className="fixed top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 bg-[#15181E]/95 backdrop-blur-md border border-amber-500/40 text-amber-500 font-sans font-extrabold text-xs md:text-sm px-6 py-3.5 rounded-full shadow-2xl text-center flex items-center gap-2 tracking-wider animate-bounce">
          <span>🌟</span> {bannerMsg}
        </div>
      )}

      {/* Popups & Dialogs Modals */}
      <ChatPopup 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
        onSend={handleSendChat} 
      />

      <MenuPopup 
        isOpen={isMenuOpen} 
        onClose={() => setIsMenuOpen(false)} 
        onRestart={handleRestart}
        p1Name={customP1Name}
        p2Name={customP2Name}
        p1Avatar={customP1Avatar}
        p2Avatar={customP2Avatar}
        onChangeP1Name={handleUpdateP1Name}
        onChangeP2Name={handleUpdateP2Name}
        onChangeP1Avatar={handleUpdateP1Avatar}
        onChangeP2Avatar={handleUpdateP2Avatar}
      />

      {/* Startup Game Mode Selection Modal */}
      {showModeModal && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in overflow-y-auto">
          <div className="w-full max-w-lg bg-gradient-to-b from-[#1F2127] to-[#0A0B0E] border-2 border-amber-500 rounded-3xl overflow-hidden shadow-2xl p-5 md:p-7 flex flex-col items-center gap-4 animate-scale-in select-none my-auto">
            {/* Header */}
            <div className="text-center">
              <span className="text-4xl animate-pulse">⚔️</span>
              <h2 className="text-amber-500 font-sans font-black text-xl md:text-2xl uppercase tracking-wider mt-1">
                CARROM MATCH SETUP
              </h2>
              <p className="text-xs text-[#E0E0E0]/65 italic font-sans mt-0.5">
                Customize player profiles and select game mode
              </p>
            </div>

            {/* Profile Selector Section (Names & 12 Avatars for both players) */}
            <ProfileSelector
              p1Name={customP1Name}
              p2Name={customP2Name}
              p1Avatar={customP1Avatar}
              p2Avatar={customP2Avatar}
              onChangeP1Name={setCustomP1Name}
              onChangeP2Name={setCustomP2Name}
              onChangeP1Avatar={setCustomP1Avatar}
              onChangeP2Avatar={setCustomP2Avatar}
            />

            {/* Mode list buttons */}
            <div className="w-full flex flex-col gap-2.5">
              <span className="text-[10px] text-amber-500 font-sans tracking-widest uppercase font-black">
                SELECT GAME MODE:
              </span>

              {/* Option 1: VS Computer */}
              <button
                onClick={() => handleSelectMode('vs_computer')}
                className="w-full p-3.5 rounded-2xl bg-[#15181E] hover:bg-[#1a1e28] border border-amber-500/10 hover:border-amber-500/50 text-left transition-all duration-150 cursor-pointer shadow-md group flex items-start gap-3"
              >
                <div className="p-2 bg-amber-500/10 group-hover:bg-amber-500/20 text-amber-500 rounded-xl text-lg shrink-0 transition-colors">
                  🤖
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-amber-400 font-sans font-bold text-xs md:text-sm tracking-wide truncate">
                    {customP1Name.trim() || 'Player 1'} vs AI Computer ({customP2Name.trim() || 'Jerry'})
                  </h3>
                  <p className="text-[10px] md:text-[11px] text-[#E0E0E0]/60 font-sans leading-tight mt-0.5">
                    Single player mode vs Computer AI. Shoot from bottom baseline!
                  </p>
                </div>
              </button>

              {/* Option 2: Human vs Human (Opposite) */}
              <button
                onClick={() => handleSelectMode('pass_play_opposite')}
                className="w-full p-3.5 rounded-2xl bg-[#15181E] hover:bg-[#1a1e28] border border-amber-500/10 hover:border-amber-500/50 text-left transition-all duration-150 cursor-pointer shadow-md group flex items-start gap-3"
              >
                <div className="p-2 bg-amber-500/10 group-hover:bg-amber-500/20 text-amber-500 rounded-xl text-lg shrink-0 transition-colors">
                  👥
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-amber-400 font-sans font-bold text-xs md:text-sm tracking-wide truncate">
                    2 Players Pass & Play ({customP1Name.trim() || 'P1'} & {customP2Name.trim() || 'P2'} - Opposite)
                  </h3>
                  <p className="text-[10px] md:text-[11px] text-[#E0E0E0]/60 font-sans leading-tight mt-0.5">
                    Human vs Human mode! {customP1Name.trim() || 'P1'} shoots from bottom, {customP2Name.trim() || 'P2'} shoots from top.
                  </p>
                </div>
              </button>

              {/* Option 3: Human vs Human (Same Side) */}
              <button
                onClick={() => handleSelectMode('pass_play_same_side')}
                className="w-full p-3.5 rounded-2xl bg-[#15181E] hover:bg-[#1a1e28] border border-amber-500/10 hover:border-amber-500/50 text-left transition-all duration-150 cursor-pointer shadow-md group flex items-start gap-3"
              >
                <div className="p-2 bg-amber-500/10 group-hover:bg-amber-500/20 text-amber-500 rounded-xl text-lg shrink-0 transition-colors">
                  🏠
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-amber-400 font-sans font-bold text-xs md:text-sm tracking-wide truncate">
                    2 Players Pass & Play ({customP1Name.trim() || 'P1'} & {customP2Name.trim() || 'P2'} - Same Side)
                  </h3>
                  <p className="text-[10px] md:text-[11px] text-[#E0E0E0]/60 font-sans leading-tight mt-0.5">
                    Casual 2-player local mode sharing the bottom baseline for both players.
                  </p>
                </div>
              </button>
            </div>
            
            {/* Quick Rules footer in Selection card */}
            <div className="w-full bg-[#0F1116] p-2.5 rounded-xl border border-white/5 text-center">
              <span className="text-[10px] text-amber-500/80 font-sans tracking-wide uppercase font-bold">
                💡 Quick Tip: You can also switch profiles anytime in ⚙️ Match Options!
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Game Over / Win Announcement Overlay */}
      {showWinnerModal && winner && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 p-4 select-none animate-fade-in">
          <div className="w-full max-w-sm bg-gradient-to-b from-[#1F2127] to-[#0A0B0E] border-4 border-amber-500 rounded-3xl overflow-hidden shadow-2xl text-center p-8 flex flex-col items-center gap-6">
            
            {/* Celebration Sparkles */}
            <div className="text-5xl animate-bounce">🏆</div>
            
            <div className="flex flex-col gap-1">
              <span className="text-amber-500 font-sans font-black text-2xl md:text-3xl uppercase tracking-wider">
                VICTORY!
              </span>
              <span className="text-[#E0E0E0]/85 text-xs md:text-sm font-medium italic mt-1 font-sans">
                {winReason}
              </span>
            </div>

            {/* Winner profile display */}
            <div className="flex flex-col items-center gap-3 bg-[#15181E] px-6 py-4 rounded-2xl border border-amber-500/20 w-full shadow-inner">
              <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-amber-500 shadow-md">
                <Avatar avatarId={winner.avatar} />
              </div>
              <span className="text-[#E0E0E0] font-sans font-bold text-lg">{winner.name}</span>
            </div>

            {/* Play Again button */}
            <button
              onClick={handleRestart}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#FFE07D] via-[#D4AF37] to-[#AA8513] border-2 border-[#FFE894] text-black font-sans font-black text-sm tracking-widest uppercase hover:scale-102 active:scale-98 transition-all duration-150 cursor-pointer shadow-lg"
            >
              Play Again ⚔️
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

import { useState, useEffect, useRef } from "react";
import { freshState, applyPowerMove, checkWinner, hasViableWinLine } from "../utils/gameLogic";
import { getAiMoveByDiff, getAiPowerMove } from "../ai/minimax";
import type {
  Player, Cell, GameState, LogEntry, GameConfig,
} from "../types";

const AI_PLAYER: Player = "O";
const GHOST_TURN_CHANCE = 0.20; // 20% same player goes again

export interface UseGameStateReturn {
  board:         Cell[];
  blockedCells:  number[];
  queues:        Record<Player, number[]>;
  current:       Player;
  winner:        Player | null;
  winLine:       number[];
  log:           LogEntry[];
  score:         Record<Player, number>;
  fadingCell:    number | null;
  popCell:       number | null;
  newBlockCell:  number | null;
  aiThinking:    boolean;
  isPlayerTurn:  boolean;
  powerUsed:     Record<Player, boolean>;
  powerModeActive: boolean;   // human has clicked "use power move" button
  isDraw:        boolean;     // game ended in a draw (no viable win lines left)
  togglePowerMode: () => void;
  handleClick:   (idx: number) => void;
  rematch:       () => void;
  resetAll:      () => void;
}

export function useGameState(config: GameConfig): UseGameStateReturn {
  const { limits, vsComputer, diff, randomVanish, twists } = config;
  const { ghostTurn, powerMove: powerMoveEnabled, shrinkingBoard } = twists;

  const [state,    setState]    = useState<GameState>(freshState);
  const [score,    setScore]    = useState<Record<Player, number>>({ X: 0, O: 0 });
  const [fadingCell,   setFadingCell]   = useState<number | null>(null);
  const [popCell,      setPopCell]      = useState<number | null>(null);
  const [newBlockCell, setNewBlockCell] = useState<number | null>(null);
  const [aiThinking,   setAiThinking]   = useState(false);
  const [powerModeActive, setPowerModeActive] = useState(false);
  const [isDraw,       setIsDraw]       = useState(false);
  const aiTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { board, queues, current, winner, winLine, log, blockedCells, powerUsed } = state;
  const isPlayerTurn = !vsComputer || current === "X";

  // ── AI turn ────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!vsComputer || current !== AI_PLAYER || winner || isDraw) return;
    setAiThinking(true);
    const delay = diff === "easy" ? 350 : diff === "medium" ? 650 : 1000;
    aiTimer.current = setTimeout(() => {
      // Check if AI should use power move first
      if (powerMoveEnabled && !state.powerUsed[AI_PLAYER]) {
        const powerTarget = getAiPowerMove(state, diff, AI_PLAYER);
        if (powerTarget !== null) {
          // AI uses power move
          const next = applyPowerMove(state, powerTarget);
          if (next) {
            const entry: LogEntry = {
              player: AI_PLAYER, placed: powerTarget + 1, vanished: null,
              ghost: false, powered: true, blocked: null,
            };
            setState({ ...next, log: [entry, ...next.log].slice(0, 8) });
            setAiThinking(false);
            return;
          }
        }
      }
      
      // Regular move
      const move = getAiMoveByDiff(state, limits, diff, AI_PLAYER);
      if (move !== null && move !== undefined) performMove(move, state, false);
      setAiThinking(false);
    }, delay);
    return () => { if (aiTimer.current) clearTimeout(aiTimer.current); };
  }, [state, vsComputer, winner, isDraw]);

  // ── Power move handler ────────────────────────────────────────────────────
  function togglePowerMode(): void {
    if (!powerMoveEnabled) return;
    if (state.powerUsed[current]) return;
    setPowerModeActive((v) => !v);
  }

  // ── Click handler ─────────────────────────────────────────────────────────
  function handleClick(idx: number): void {
    if (aiThinking || winner || isDraw) return;
    if (!isPlayerTurn) return;

    // Power move: clicking an opponent piece removes it
    if (powerModeActive) {
      const opponent: Player = current === "X" ? "O" : "X";
      if (board[idx] !== opponent) return;
      const next = applyPowerMove(state, idx);
      if (!next) return;

      const entry: LogEntry = {
        player: current, placed: idx + 1, vanished: null,
        ghost: false, powered: true, blocked: null,
      };
      setState({ ...next, log: [entry, ...next.log].slice(0, 8) });
      setPowerModeActive(false);
      return;
    }

    performMove(idx, state, false);
  }

  // ── Core move execution ───────────────────────────────────────────────────
  function performMove(idx: number, s: GameState, isGhost: boolean): void {
    if (s.board[idx] !== null || s.winner || s.blockedCells.includes(idx)) return;

    const nb: Cell[] = [...s.board];
    const q: number[] = [...s.queues[s.current]];
    nb[idx] = s.current;
    q.push(idx);

    setPopCell(idx);
    setTimeout(() => setPopCell(null), 300);

    // Win check
    const result = checkWinner(nb);
    if (result) {
      setState((prev) => ({
        ...prev, board: nb,
        queues: { ...prev.queues, [s.current]: q },
        winner: result.winner, winLine: result.line,
      }));
      setScore((sc) => ({ ...sc, [result.winner]: sc[result.winner] + 1 }));
      return;
    }

    // Vanish
    let vanished: number | null = null;
    if (q.length >= limits[s.current]) {
      let vanishIdx = 0;
      if (randomVanish && Math.random() >= 0.70) {
        vanishIdx = Math.floor(Math.random() * q.length);
      }
      vanished = q[vanishIdx];
      q.splice(vanishIdx, 1);
      setFadingCell(vanished);
      setTimeout(() => setFadingCell(null), 450);
      nb[vanished] = null;
    }

    // Shrinking board - only block cells that leave at least one viable winning line
    let newBlock: number | null = null;
    const newMoveCount = s.moveCount + 1;
    let newBlocked = [...s.blockedCells];
    if (shrinkingBoard && newMoveCount > 0 && newMoveCount % 6 === 0) {
      const candidates = nb
        .map((v, i) => (v === null && !newBlocked.includes(i) ? i : -1))
        .filter((i) => i >= 0);
      
      // Filter to only cells that leave at least one viable winning line
      const safeCandidates = candidates.filter((cellIdx) => {
        const hypotheticalBlocked = [...newBlocked, cellIdx];
        return hasViableWinLine(hypotheticalBlocked);
      });
      
      if (safeCandidates.length) {
        newBlock = safeCandidates[Math.floor(Math.random() * safeCandidates.length)];
        newBlocked = [...newBlocked, newBlock];
        setNewBlockCell(newBlock);
        setTimeout(() => setNewBlockCell(null), 1200);
      }
      // If no safe candidates, skip blocking this turn to keep game winnable
    }
    
    // Check for draw: no viable winning lines remain
    if (!hasViableWinLine(newBlocked)) {
      setIsDraw(true);
    }

    // Ghost turn: 20% chance same player goes again (only if twist enabled & not already ghost)
    const applyGhost = ghostTurn && !isGhost && Math.random() < GHOST_TURN_CHANCE;
    const next: Player = applyGhost ? s.current : (s.current === "X" ? "O" : "X");

    const entry: LogEntry = {
      player: s.current, placed: idx + 1, vanished: vanished !== null ? vanished + 1 : null,
      ghost: applyGhost, powered: false, blocked: newBlock,
    };

    const newState: GameState = {
      board: nb,
      blockedCells: newBlocked,
      queues: { ...s.queues, [s.current]: q },
      current: next,
      winner: null,
      winLine: [],
      log: [entry, ...s.log].slice(0, 8),
      moveCount: newMoveCount,
      powerUsed: { ...s.powerUsed },
    };

    setState(newState);

    // If ghost turn + AI's next turn is still AI, re-trigger AI
    if (applyGhost && vsComputer && next === AI_PLAYER) {
      setTimeout(() => {
        setAiThinking(true);
        setTimeout(() => {
          const move = getAiMoveByDiff(newState, limits, diff, AI_PLAYER);
          if (move !== null && move !== undefined) performMove(move, newState, true);
          setAiThinking(false);
        }, 600);
      }, 100);
    }
  }

  function rematch(): void {
    setState(freshState());
    setPowerModeActive(false);
    setIsDraw(false);
  }

  function resetAll(): void {
    setState(freshState());
    setScore({ X: 0, O: 0 });
    setPowerModeActive(false);
    setIsDraw(false);
  }

  return {
    board, blockedCells, queues, current, winner, winLine, log,
    score, fadingCell, popCell, newBlockCell, aiThinking,
    isPlayerTurn, powerUsed, powerModeActive, isDraw,
    togglePowerMode, handleClick, rematch, resetAll,
  };
}
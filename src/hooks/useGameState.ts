import { useState, useEffect, useRef } from "react";
import { freshState, applyMove, checkWinner } from "../utils/gameLogic";
import { getAiMoveByDiff } from "../ai/minimax";
import type {
  Player,
  Cell,
  GameState,
  PlayerLimits,
  Difficulty,
  LogEntry,
} from "../types";

const AI_PLAYER: Player = "O";

export interface UseGameStateReturn {
  board: Cell[];
  queues: Record<Player, number[]>;
  current: Player;
  winner: Player | null;
  winLine: number[];
  log: LogEntry[];
  score: Record<Player, number>;
  fadingCell: number | null;
  popCell: number | null;
  aiThinking: boolean;
  isPlayerTurn: boolean;
  handleClick: (idx: number) => void;
  rematch: () => void;
  resetAll: () => void;
}

/**
 * Encapsulates all game state, move handling, and AI turn triggering.
 */
export function useGameState(
  limits: PlayerLimits,
  vsComputer: boolean,
  diff: Difficulty,
): UseGameStateReturn {
  const [state, setState] = useState<GameState>(freshState);
  const [score, setScore] = useState<Record<Player, number>>({ X: 0, O: 0 });
  const [fadingCell, setFadingCell] = useState<number | null>(null);
  const [popCell, setPopCell] = useState<number | null>(null);
  const [aiThinking, setAiThinking] = useState(false);
  const aiTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { board, queues, current, winner, winLine, log } = state;
  const isPlayerTurn = !vsComputer || current === "X";

  // ── AI turn trigger ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!vsComputer || current !== AI_PLAYER || winner) return;

    setAiThinking(true);
    const delay = diff === "easy" ? 300 : diff === "medium" ? 600 : 900;

    aiTimer.current = setTimeout(() => {
      const move = getAiMoveByDiff(state, limits, diff, AI_PLAYER);
      if (move !== null && move !== undefined) {
        performMove(move, state);
      }
      setAiThinking(false);
    }, delay);

    return () => {
      if (aiTimer.current) clearTimeout(aiTimer.current);
    };
  }, [state, vsComputer, winner]);

  // ── Core move execution ──────────────────────────────────────────────────────
  function performMove(idx: number, currentState: GameState): void {
    if (currentState.board[idx] || currentState.winner) return;

    const nb: Cell[] = [...currentState.board];
    const q: number[] = [...currentState.queues[currentState.current]];
    const limit = limits[currentState.current];

    nb[idx] = currentState.current;
    q.push(idx);

    setPopCell(idx);
    setTimeout(() => setPopCell(null), 300);

    const result = checkWinner(nb);
    if (result) {
      setState((s) => ({
        ...s,
        board: nb,
        queues: { ...s.queues, [currentState.current]: q },
        winner: result.winner,
        winLine: result.line,
      }));
      setScore((s) => ({ ...s, [result.winner]: s[result.winner] + 1 }));
      return;
    }

    let vanished: number | null = null;
    if (q.length >= limit) {
      vanished = q.shift()!;
      setFadingCell(vanished);
      setTimeout(() => setFadingCell(null), 450);
      nb[vanished] = null;
    }

    const next: Player = currentState.current === "X" ? "O" : "X";
    const newEntry: LogEntry = {
      player: currentState.current,
      placed: idx + 1,
      vanished: vanished !== null ? vanished + 1 : null,
    };

    setState({
      board: nb,
      queues: { ...currentState.queues, [currentState.current]: q },
      current: next,
      winner: null,
      winLine: [],
      log: [newEntry, ...currentState.log].slice(0, 6),
    });
  }

  // ── Public handlers ──────────────────────────────────────────────────────────
  function handleClick(idx: number): void {
    if (!isPlayerTurn || aiThinking || winner) return;
    performMove(idx, state);
  }

  function rematch(): void {
    setState(freshState());
  }

  function resetAll(): void {
    setState(freshState());
    setScore({ X: 0, O: 0 });
  }

  return {
    board, queues, current, winner, winLine, log,
    score, fadingCell, popCell, aiThinking,
    isPlayerTurn,
    handleClick, rematch, resetAll,
  };
}
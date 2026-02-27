import { WINNING_COMBOS } from "../constants";
import type { Cell, Player, PlayerLimits, GameState, WinResult, LogEntry } from "../types";

/**
 * Check if the board has a winner.
 * Returns { winner, line } or null.
 */
export function checkWinner(board: Cell[]): WinResult | null {
  for (const [a, b, c] of WINNING_COMBOS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as Player, line: [a, b, c] };
    }
  }
  return null;
}

/**
 * Returns a clean initial game state.
 */
export function freshState(): GameState {
  return {
    board: Array(9).fill(null) as Cell[],
    queues: { X: [], O: [] },
    current: "X",
    winner: null,
    winLine: [],
    log: [],
  };
}

/**
 * Apply a move immutably. Handles piece vanishing.
 * Returns new state, or null if the move is invalid.
 */
export function applyMove(
  state: GameState,
  idx: number,
  limits: PlayerLimits,
): (GameState & { _vanished?: number | null }) | null {
  const { board, queues, current } = state;
  if (board[idx] || state.winner) return null;

  const nb: Cell[] = [...board];
  const q: number[] = [...queues[current]];
  nb[idx] = current;
  q.push(idx);

  const result = checkWinner(nb);
  if (result) {
    return {
      ...state,
      board: nb,
      queues: { ...queues, [current]: q },
      winner: result.winner,
      winLine: result.line,
    };
  }

  let vanished: number | null = null;
  if (q.length >= limits[current]) {
    vanished = q.shift()!;
    nb[vanished] = null;
  }

  const next: Player = current === "X" ? "O" : "X";
  return {
    board: nb,
    queues: { ...queues, [current]: q },
    current: next,
    winner: null,
    winLine: [],
    log: [] as LogEntry[],
    _vanished: vanished,
  };
}
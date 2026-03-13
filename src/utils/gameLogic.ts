import { WINNING_COMBOS, CELL_COUNT } from "../constants";
import type {
  Cell, Player, PlayerLimits, GameState, WinResult, LogEntry,
} from "../types";

// ─── Viable Win Lines Check ───────────────────────────────────────────────────

/**
 * Returns which winning lines are still viable (no blocked cells in them).
 */
export function getViableWinLines(blockedCells: number[]): number[][] {
  return WINNING_COMBOS.filter(
    (combo) => !combo.some((cell) => blockedCells.includes(cell))
  );
}

/** Counts how many winning lines are still viable. */
export function countViableWinLines(blockedCells: number[]): number {
  return getViableWinLines(blockedCells).length;
}

/**
 * Checks if at least one winning line is still achievable (not fully blocked).
 * A line is unwinnable if any cell in it is blocked.
 * Kept for backwards-compat; equivalent to requiring >= 1 win line.
 */
export function hasViableWinLine(blockedCells: number[]): boolean {
  return countViableWinLines(blockedCells) >= 1;
}

/**
 * Checks if at least `minLines` winning lines are still achievable.
 */
export function hasMinWinLines(blockedCells: number[], minLines: number): boolean {
  return countViableWinLines(blockedCells) >= minLines;
}

// ─── Winner Check ─────────────────────────────────────────────────────────────

export function checkWinner(board: Cell[]): WinResult | null {
  for (const combo of WINNING_COMBOS) {
    const [a, b, c, d] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c] && board[a] === board[d]) {
      return { winner: board[a] as Player, line: combo };
    }
  }
  return null;
}

// ─── Fresh State ──────────────────────────────────────────────────────────────

export function freshState(): GameState {
  return {
    board:        Array(CELL_COUNT).fill(null) as Cell[],
    blockedCells: [],
    queues:       { X: [], O: [] },
    current:      "X",
    winner:       null,
    winLine:      [],
    log:          [],
    moveCount:    0,
    powerUsed:    { X: false, O: false },
  };
}

// ─── Vanish Index Selection ───────────────────────────────────────────────────

/**
 * Picks which index in the queue to remove.
 * randomVanish=true: 70% oldest (index 0), 30% a random element.
 */
export function pickVanishIndex(queue: number[], randomVanish: boolean): number {
  if (!randomVanish || Math.random() < 0.70) return 0; // oldest
  return Math.floor(Math.random() * queue.length);
}

// ─── Shrinking Board ──────────────────────────────────────────────────────────

/**
 * After every 6 total moves, pick a random empty, unblocked cell to block.
 * SMART BLOCKING: Only blocks cells that leave at least one viable winning line.
 * Returns the newly blocked cell index, or null if none available/safe.
 */
export function pickCellToBlock(
  board: Cell[],
  blockedCells: number[],
  moveCount: number,
  minLines: number = 1,
): number | null {
  // Only consider blocking every 6 total moves
  if (moveCount === 0 || moveCount % 6 !== 0) return null;

  // Get all empty, unblocked cells
  const emptyCells = board
    .map((v, i) => (v === null && !blockedCells.includes(i) ? i : -1))
    .filter((i) => i >= 0);
  if (!emptyCells.length) return null;

  // A cell is safe to block if, after blocking it, we still
  // have at least `minLines` viable winning lines.
  const candidates: number[] = [];
  for (const cell of emptyCells) {
    const newBlocked = [...blockedCells, cell];
    if (hasMinWinLines(newBlocked, minLines)) candidates.push(cell);
  }
  if (!candidates.length) return null;

  return candidates[Math.floor(Math.random() * candidates.length)];
}

// ─── Apply Move ───────────────────────────────────────────────────────────────

export interface ApplyMoveResult extends GameState {
  _vanished: number | null;
  _newBlock: number | null;
}

export function applyMove(
  state: GameState,
  idx: number,
  limits: PlayerLimits,
  randomVanish: boolean,
  shrinkingBoard: boolean,
): ApplyMoveResult | null {
  const { board, queues, current, blockedCells, moveCount } = state;
  if (board[idx] !== null || state.winner || blockedCells.includes(idx)) return null;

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
      moveCount: moveCount + 1,
      _vanished: null,
      _newBlock: null,
    };
  }

  // Vanish logic
  let vanished: number | null = null;
  if (q.length >= limits[current]) {
    const vanishIdx = pickVanishIndex(q, randomVanish);
    vanished = q[vanishIdx];
    q.splice(vanishIdx, 1);
    nb[vanished] = null;
  }

  const newMoveCount = moveCount + 1;
  const next: Player = current === "X" ? "O" : "X";

  // Shrinking board
  let newBlock: number | null = null;
  let newBlocked = [...blockedCells];
  if (shrinkingBoard) {
    newBlock = pickCellToBlock(nb, newBlocked, newMoveCount);
    if (newBlock !== null) newBlocked = [...newBlocked, newBlock];
  }

  return {
    board: nb,
    blockedCells: newBlocked,
    queues: { ...queues, [current]: q },
    current: next,
    winner: null,
    winLine: [],
    log: [] as LogEntry[],
    moveCount: newMoveCount,
    powerUsed: { ...state.powerUsed },
    _vanished: vanished,
    _newBlock: newBlock,
  };
}

// ─── Power Move: Remove opponent piece ────────────────────────────────────────

/**
 * Remove an opponent's piece from the board (power move).
 * Also removes it from that player's queue.
 */
export function applyPowerMove(
  state: GameState,
  targetIdx: number,
): GameState | null {
  const { board, queues, current } = state;
  const opponent: Player = current === "X" ? "O" : "X";
  if (board[targetIdx] !== opponent) return null;
  if (state.powerUsed[current]) return null;

  const nb: Cell[] = [...board];
  nb[targetIdx] = null;
  const newQueue = queues[opponent].filter((i) => i !== targetIdx);
  const next: Player = current === "X" ? "O" : "X";

  return {
    ...state,
    board: nb,
    queues: { ...queues, [opponent]: newQueue },
    current: next,
    powerUsed: { ...state.powerUsed, [current]: true },
  };
}
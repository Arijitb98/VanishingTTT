import { applyMove, checkWinner } from "../utils/gameLogic";
import type { GameState, Player, PlayerLimits, Difficulty } from "../types";

// ─── Core Minimax ─────────────────────────────────────────────────────────────

function minimax(
  state: GameState,
  limits: PlayerLimits,
  depth: number,
  isMaximizing: boolean,
  aiPlayer: Player,
  alpha: number,
  beta: number,
  depthLimit = 5,
): number {
  const result = checkWinner(state.board);
  if (result) return result.winner === aiPlayer ? 10 - depth : depth - 10;
  if (depth >= depthLimit) return 0;

  const moves = state.board
    .map((v, i) => (v === null ? i : -1))
    .filter((i) => i >= 0);
  if (moves.length === 0) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (const m of moves) {
      const next = applyMove(state, m, limits);
      if (!next) continue;
      const score = minimax(next, limits, depth + 1, false, aiPlayer, alpha, beta, depthLimit);
      best = Math.max(best, score);
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const m of moves) {
      const next = applyMove(state, m, limits);
      if (!next) continue;
      const score = minimax(next, limits, depth + 1, true, aiPlayer, alpha, beta, depthLimit);
      best = Math.min(best, score);
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }
}

// ─── Best Move via Minimax ────────────────────────────────────────────────────

function getBestMove(
  state: GameState,
  limits: PlayerLimits,
  aiPlayer: Player,
  depthLimit = 5,
): number {
  const moves = state.board
    .map((v, i) => (v === null ? i : -1))
    .filter((i) => i >= 0);

  let bestScore = -Infinity;
  let bestMove = moves[Math.floor(Math.random() * moves.length)];

  for (const m of moves) {
    const next = applyMove(state, m, limits);
    if (!next) continue;
    const score = minimax(next, limits, 0, false, aiPlayer, -Infinity, Infinity, depthLimit);
    if (score > bestScore) {
      bestScore = score;
      bestMove = m;
    }
  }
  return bestMove;
}

// ─── 1-Move Look-ahead: Win or Block ─────────────────────────────────────────

function getInstantWinOrBlock(
  state: GameState,
  limits: PlayerLimits,
  aiPlayer: Player,
): number | null {
  const humanPlayer: Player = aiPlayer === "O" ? "X" : "O";
  const moves = state.board
    .map((v, i) => (v === null ? i : -1))
    .filter((i) => i >= 0);

  // Take the win if available
  for (const m of moves) {
    const next = applyMove(state, m, limits);
    if (next?.winner === aiPlayer) return m;
  }
  // Otherwise block the human from winning
  for (const m of moves) {
    const fakeState: GameState = { ...state, current: humanPlayer };
    const next = applyMove(fakeState, m, limits);
    if (next?.winner === humanPlayer) return m;
  }
  return null;
}

// ─── Difficulty Router ────────────────────────────────────────────────────────

/**
 * Easy   — notices obvious wins/blocks ~75% of the time, otherwise random
 * Medium — always handles immediate threats, shallow minimax (depth 2), 25% random noise
 * Hard   — full minimax at depth 5
 */
export function getAiMoveByDiff(
  state: GameState,
  limits: PlayerLimits,
  diff: Difficulty,
  aiPlayer: Player,
): number | null {
  const moves = state.board
    .map((v, i) => (v === null ? i : -1))
    .filter((i) => i >= 0);

  if (!moves.length) return null;

  const rand = (): number => moves[Math.floor(Math.random() * moves.length)];

  if (diff === "easy") {
    const instant = getInstantWinOrBlock(state, limits, aiPlayer);
    if (instant !== null && Math.random() < 0.75) return instant;
    return rand();
  }

  if (diff === "medium") {
    const instant = getInstantWinOrBlock(state, limits, aiPlayer);
    if (instant !== null) return instant;
    if (Math.random() < 0.25) return rand();
    return getBestMove(state, limits, aiPlayer, 2);
  }

  // hard
  return getBestMove(state, limits, aiPlayer, 5);
}
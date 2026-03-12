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
  depthLimit: number,
): number {
  const result = checkWinner(state.board);
  if (result) return result.winner === aiPlayer ? 20 - depth : depth - 20;
  if (depth >= depthLimit) return 0;

  const moves = state.board
    .map((v, i) => (v === null && !state.blockedCells.includes(i) ? i : -1))
    .filter((i) => i >= 0);
  if (moves.length === 0) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (const m of moves) {
      // Use deterministic vanish (oldest) for AI look-ahead — random vanish makes
      // exact lookahead unreliable, so AI plans against the most likely outcome
      const next = applyMove(state, m, limits, false, false);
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
      const next = applyMove(state, m, limits, false, false);
      if (!next) continue;
      const score = minimax(next, limits, depth + 1, true, aiPlayer, alpha, beta, depthLimit);
      best = Math.min(best, score);
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }
}

// ─── Best Move ────────────────────────────────────────────────────────────────

function getBestMove(
  state: GameState,
  limits: PlayerLimits,
  aiPlayer: Player,
  depthLimit: number,
): number {
  const moves = state.board
    .map((v, i) => (v === null && !state.blockedCells.includes(i) ? i : -1))
    .filter((i) => i >= 0);

  let bestScore = -Infinity;
  let bestMove = moves[Math.floor(Math.random() * moves.length)];

  for (const m of moves) {
    const next = applyMove(state, m, limits, false, false);
    if (!next) continue;
    const score = minimax(next, limits, 0, false, aiPlayer, -Infinity, Infinity, depthLimit);
    if (score > bestScore) {
      bestScore = score;
      bestMove = m;
    }
  }
  return bestMove;
}

// ─── 1-Move Look-ahead ────────────────────────────────────────────────────────

function getInstantWinOrBlock(
  state: GameState,
  limits: PlayerLimits,
  aiPlayer: Player,
): number | null {
  const humanPlayer: Player = aiPlayer === "O" ? "X" : "O";
  const moves = state.board
    .map((v, i) => (v === null && !state.blockedCells.includes(i) ? i : -1))
    .filter((i) => i >= 0);

  for (const m of moves) {
    const next = applyMove(state, m, limits, false, false);
    if (next?.winner === aiPlayer) return m;
  }
  for (const m of moves) {
    const fakeState: GameState = { ...state, current: humanPlayer };
    const next = applyMove(fakeState, m, limits, false, false);
    if (next?.winner === humanPlayer) return m;
  }
  return null;
}

// ─── AI Power Move Evaluation ─────────────────────────────────────────────────

import { WINNING_COMBOS } from "../constants";

/**
 * Evaluates whether AI should use power move and which piece to remove.
 * Returns the cell index to remove, or null if power move shouldn't be used.
 * 
 * Strategy:
 * - Use power move if opponent has 3-in-a-row threat that can't be blocked normally
 * - Use power move if removing a piece creates a winning opportunity
 * - Hard AI uses it more strategically, easy/medium use it reactively
 */
export function getAiPowerMove(
  state: GameState,
  diff: Difficulty,
  aiPlayer: Player,
): number | null {
  const humanPlayer: Player = aiPlayer === "O" ? "X" : "O";
  const { board, blockedCells } = state;
  
  // Get all opponent pieces on the board
  const opponentPieces = board
    .map((v, i) => (v === humanPlayer ? i : -1))
    .filter((i) => i >= 0);
  
  if (opponentPieces.length === 0) return null;
  
  // Check for immediate threats (opponent has 3 in a line with 1 empty)
  const threats: { combo: number[]; emptyCell: number; opponentCells: number[] }[] = [];
  
  for (const combo of WINNING_COMBOS) {
    // Skip combos with blocked cells
    if (combo.some(c => blockedCells.includes(c))) continue;
    
    const opponentInCombo = combo.filter(c => board[c] === humanPlayer);
    const emptyInCombo = combo.filter(c => board[c] === null);
    const aiInCombo = combo.filter(c => board[c] === aiPlayer);
    
    // Threat: opponent has 3, one empty, AI has none
    if (opponentInCombo.length === 3 && emptyInCombo.length === 1 && aiInCombo.length === 0) {
      threats.push({ combo, emptyCell: emptyInCombo[0], opponentCells: opponentInCombo });
    }
  }
  
  // If there's a threat, consider using power move
  if (threats.length > 0) {
    // Check if we can block normally
    const canBlockNormally = threats.some(t => {
      const emptyCell = t.emptyCell;
      return board[emptyCell] === null && !blockedCells.includes(emptyCell);
    });
    
    // For hard difficulty: use power move if multiple threats exist (can't block all)
    // For medium: use power move 50% of the time when threatened
    // For easy: use power move 20% of the time when threatened
    const shouldUsePower = 
      (diff === "hard" && threats.length >= 2) ||
      (diff === "hard" && !canBlockNormally) ||
      (diff === "medium" && threats.length >= 2 && Math.random() < 0.5) ||
      (diff === "easy" && threats.length >= 2 && Math.random() < 0.2);
    
    if (shouldUsePower) {
      // Remove a piece from the most dangerous threat
      // Prefer removing pieces that appear in multiple threats
      const pieceCount: Record<number, number> = {};
      for (const t of threats) {
        for (const cell of t.opponentCells) {
          pieceCount[cell] = (pieceCount[cell] || 0) + 1;
        }
      }
      
      // Find piece with highest threat count
      let bestPiece = opponentPieces[0];
      let bestCount = 0;
      for (const [cell, count] of Object.entries(pieceCount)) {
        if (count > bestCount) {
          bestCount = count;
          bestPiece = parseInt(cell);
        }
      }
      return bestPiece;
    }
  }
  
  // For hard AI: proactively use power move to create winning opportunity
  if (diff === "hard" && opponentPieces.length >= 2) {
    for (const pieceToRemove of opponentPieces) {
      // Simulate removing this piece
      const testBoard = [...board];
      testBoard[pieceToRemove] = null;
      
      // Check if AI can win on next move after removal
      const availableMoves = testBoard
        .map((v, i) => (v === null && !blockedCells.includes(i) ? i : -1))
        .filter((i) => i >= 0);
      
      for (const move of availableMoves) {
        const simBoard = [...testBoard];
        simBoard[move] = aiPlayer;
        
        // Check if this creates a win
        for (const combo of WINNING_COMBOS) {
          if (combo.some(c => blockedCells.includes(c))) continue;
          if (combo.every(c => simBoard[c] === aiPlayer)) {
            return pieceToRemove;
          }
        }
      }
    }
  }
  
  return null;
}

// ─── Difficulty Router ────────────────────────────────────────────────────────

export function getAiMoveByDiff(
  state: GameState,
  limits: PlayerLimits,
  diff: Difficulty,
  aiPlayer: Player,
): number | null {
  const moves = state.board
    .map((v, i) => (v === null && !state.blockedCells.includes(i) ? i : -1))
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
    return getBestMove(state, limits, aiPlayer, 3);
  }

  // hard — deeper look-ahead on bigger board
  return getBestMove(state, limits, aiPlayer, 5);
}
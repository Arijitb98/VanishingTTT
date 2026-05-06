import { PLAYER_COLOR } from "../../constants";
import type { Cell, Player, PlayerLimits } from "../../types";

interface GameBoardProps {
  board: Cell[];
  blockedCells: number[];
  queues: Record<Player, number[]>;
  limits: PlayerLimits;
  winLine: number[];
  fadingCell: number | null;
  popCell: number | null;
  newBlockCell: number | null;
  isPlayerTurn: boolean;
  aiThinking: boolean;
  winner: Player | null;
  powerModeActive: boolean;
  hiddenQueue: boolean;
  current: Player;
  onCellClick: (idx: number) => void;
}

/**
 * The 4×4 game grid.
 */
export function GameBoard({
  board, blockedCells, queues, limits, winLine,
  fadingCell, popCell, newBlockCell,
  isPlayerTurn, aiThinking, winner,
  powerModeActive, hiddenQueue, current,
  onCellClick,
}: GameBoardProps) {
  const opponent: Player = current === "X" ? "O" : "X";

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, width: "100%", maxWidth: "min(560px, 100%)", margin: "0 auto 10px" }}>
      {board.map((val, idx) => {
        const isBlocked = blockedCells.includes(idx);
        const isWin = winLine.includes(idx);
        const isFading = fadingCell === idx;
        const isPop = popCell === idx;
        const isNewBlock = newBlockCell === idx;
        const color: string | null = val ? PLAYER_COLOR[val] : null;

        // Next-to-vanish: only show if hiddenQueue is OFF
        const isNextVanish = !hiddenQueue &&
          val !== null &&
          queues[val].length >= limits[val] - 1 &&
          queues[val][0] === idx;

        const rgbWin = val === "X" ? "103,232,249" : "251,113,133";

        // In power mode, hoverable cells are opponent pieces
        const isPowerTarget = powerModeActive && board[idx] === opponent;
        const isNormalClickable = !val && !winner && isPlayerTurn && !aiThinking && !isBlocked && !powerModeActive;
        const clickable = isNormalClickable || isPowerTarget;

        let bg = "rgba(255,255,255,0.04)";
        if (isBlocked) bg = "rgba(255,255,255,0.015)";
        if (isWin) bg = `rgba(${rgbWin},0.14)`;
        if (isNewBlock) bg = "rgba(239,68,68,0.15)";
        if (isPowerTarget) bg = "rgba(244,114,182,0.12)";

        return (
          <div
            key={idx}
            onClick={() => clickable && onCellClick(idx)}
            style={{
              width: "100%",
              aspectRatio: "1 / 1",
              borderRadius: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              cursor: clickable ? "pointer" : isBlocked ? "not-allowed" : "default",
              background: bg,
              border: `1.5px solid ${isWin ? `rgba(${rgbWin},0.5)` :
                  isBlocked ? "rgba(255,255,255,0.03)" :
                    isNewBlock ? "rgba(239,68,68,0.5)" :
                      isPowerTarget ? "rgba(251,113,133,0.5)" :
                        "rgba(255,255,255,0.07)"
                }`,
              boxShadow: isWin ? `0 0 20px rgba(${rgbWin},0.25)` : isNewBlock ? "0 0 16px rgba(239,68,68,0.3)" : "none",
              transform: isWin ? "scale(1.04)" : "scale(1)",
              animation: isFading ? "vanishPulse 0.45s ease forwards" :
                isNewBlock ? "blockFlash 0.6s ease" : "none",
              transition: "background 0.15s, border 0.15s, transform 0.2s",
              opacity: isBlocked ? 0.25 : (!isPlayerTurn && !val && !winner && !isBlocked) ? 0.65 : 1,
            }}
            onMouseEnter={(e) => {
              if (isNormalClickable) e.currentTarget.style.background = "rgba(255,255,255,0.09)";
              if (isPowerTarget) e.currentTarget.style.background = "rgba(251,113,133,0.22)";
            }}
            onMouseLeave={(e) => {
              if (isNormalClickable) e.currentTarget.style.background = "rgba(255,255,255,0.04)";
              if (isPowerTarget) e.currentTarget.style.background = "rgba(251,113,133,0.12)";
            }}
          >
            {/* Blocked cell X */}
            {isBlocked && (
              <span style={{ color: "rgba(239,68,68,0.4)", fontSize: 18, fontWeight: 900 }}>✕</span>
            )}

            {/* Player piece */}
            {val && color && !isBlocked && (
              <span style={{
                color,
                fontWeight: 900,
                fontSize: "clamp(18px, 6vw, 32px)",
                textShadow: isWin ? `0 0 16px ${color}` : "none",
                animation: isPop ? "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1) forwards" : "none",
              }}>
                {val}
              </span>
            )}

            {/* Orange vanish dot — only when hiddenQueue=false */}
            {isNextVanish && !isWin && (
              <div style={{
                position: "absolute", top: 4, right: 4,
                width: 7, height: 7, borderRadius: "50%",
                background: "#f97316", boxShadow: "0 0 6px #f97316",
                animation: "warn 1.2s infinite",
              }} />
            )}

            {/* Power target glow ring */}
            {isPowerTarget && (
              <div style={{
                position: "absolute", inset: 0, borderRadius: 13,
                border: "2px solid rgba(251,113,133,0.6)",
                animation: "warn 0.8s infinite",
                pointerEvents: "none",
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}
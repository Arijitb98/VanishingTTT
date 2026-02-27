import { PLAYER_COLOR } from "../../constants";
import type { Cell, Player, PlayerLimits } from "../../types";

interface GameBoardProps {
  board: Cell[];
  queues: Record<Player, number[]>;
  limits: PlayerLimits;
  winLine: number[];
  fadingCell: number | null;
  popCell: number | null;
  isPlayerTurn: boolean;
  aiThinking: boolean;
  winner: Player | null;
  onCellClick: (idx: number) => void;
}

/**
 * The 3×3 game grid. Handles cell rendering, win highlights,
 * vanish animations, and the "next to vanish" dot indicator.
 */
export function GameBoard({
  board,
  queues,
  limits,
  winLine,
  fadingCell,
  popCell,
  isPlayerTurn,
  aiThinking,
  winner,
  onCellClick,
}: GameBoardProps) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(80px, 1fr))",
        gap: 10,
        width: "100%",
        marginBottom: 12,
      }}
    >
      {board.map((val, idx) => {
        const isWin = winLine.includes(idx);
        const isFading = fadingCell === idx;
        const isPop = popCell === idx;
        const color: string | null = val ? PLAYER_COLOR[val] : null;
        const isNextVanish =
          val !== null &&
          queues[val][0] === idx &&
          queues[val].length === limits[val] - 1;
        const rgbWin = val === "X" ? "103,232,249" : "251,113,133";
        const clickable = !val && !winner && isPlayerTurn && !aiThinking;

        return (
          <div
            key={idx}
            onClick={() => onCellClick(idx)}
            style={{
              width: "100%",
              aspectRatio: "1 / 1",
              borderRadius: 18,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              cursor: clickable ? "pointer" : "default",
              background: isWin ? `rgba(${rgbWin},0.12)` : "rgba(255,255,255,0.04)",
              border: `1.5px solid ${isWin ? `rgba(${rgbWin},0.5)` : "rgba(255,255,255,0.07)"}`,
              boxShadow: isWin ? `0 0 24px rgba(${rgbWin},0.25)` : "none",
              transform: isWin ? "scale(1.05)" : "scale(1)",
              animation: isFading ? "vanishPulse 0.45s ease forwards" : "none",
              transition: "background 0.15s, border 0.15s, transform 0.2s",
              opacity: !isPlayerTurn && !val && !winner ? 0.6 : 1,
            }}
            onMouseEnter={(e) => {
              if (clickable) e.currentTarget.style.background = "rgba(255,255,255,0.09)";
            }}
            onMouseLeave={(e) => {
              if (clickable) e.currentTarget.style.background = "rgba(255,255,255,0.04)";
            }}
          >
            {val && color && (
              <span
                style={{
                  color,
                  fontWeight: 900,
                  fontSize: 40,
                  textShadow: isWin ? `0 0 18px ${color}` : "none",
                  animation: isPop ? "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1) forwards" : "none",
                }}
              >
                {val}
              </span>
            )}

            {/* Orange dot = this piece vanishes on player's next move */}
            {isNextVanish && !isWin && (
              <div
                style={{
                  position: "absolute",
                  top: 6,
                  right: 6,
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#f97316",
                  boxShadow: "0 0 8px #f97316",
                  animation: "warn 1.2s infinite",
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
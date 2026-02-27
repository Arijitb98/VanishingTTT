import { PLAYER_COLOR, PLAYER_BG, PLAYER_BORDER } from "../../constants";
import type { Player } from "../../types";

interface PlayerPanelProps {
  player: Player;
  queue: number[];
  limit: number;
  score: number;
  isActive: boolean;
  isAI: boolean;
  aiThinking: boolean;
  vsComputer: boolean;
}

/**
 * Shows a player's token, piece dots, score, and vanish warning.
 */
export function PlayerPanel({
  player,
  queue,
  limit,
  score,
  isActive,
  isAI,
  aiThinking,
  vsComputer,
}: PlayerPanelProps) {
  const maxPieces = limit - 1;
  const aboutToVanish = queue.length === maxPieces;
  const label = vsComputer ? (player === "X" ? "You" : "🤖 AI") : player;

  return (
    <div
      style={{
        flex: 1,
        padding: "12px 16px",
        borderRadius: 18,
        textAlign: "center",
        background: isActive ? PLAYER_BG[player] : "rgba(255,255,255,0.03)",
        border: `1.5px solid ${isActive ? PLAYER_BORDER[player] : "rgba(255,255,255,0.05)"}`,
        transform: isActive ? "scale(1.04)" : "scale(0.96)",
        opacity: isActive ? 1 : 0.5,
        transition: "all 0.25s",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 6, justifyContent: "center" }}>
        <span style={{ color: PLAYER_COLOR[player], fontWeight: 900, fontSize: 22 }}>{player}</span>
        <span style={{ color: "#374151", fontSize: 11 }}>×{score}</span>
      </div>

      <p style={{ color: isActive ? PLAYER_COLOR[player] : "#4b5563", fontSize: 10, margin: "4px 0", fontWeight: 600 }}>
        {label}
        {isAI && isActive && aiThinking && " 🤔"}
      </p>

      {/* Piece dots */}
      <div style={{ display: "flex", gap: 4, justifyContent: "center", marginTop: 6 }}>
        {Array.from({ length: maxPieces }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              background: i < queue.length ? PLAYER_COLOR[player] : "rgba(255,255,255,0.08)",
              boxShadow: i < queue.length ? `0 0 8px ${PLAYER_COLOR[player]}` : "none",
              transition: "all 0.3s",
            }}
          />
        ))}
      </div>

      <p
        style={{
          color: aboutToVanish && isActive ? "#f97316" : "#374151",
          fontSize: 10,
          marginTop: 6,
          animation: aboutToVanish && isActive ? "warn 1.2s infinite" : "none",
        }}
      >
        {aboutToVanish && isActive ? "⚠ next move vanishes!" : `vanish on move ${limit}`}
      </p>
    </div>
  );
}
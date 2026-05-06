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
  hiddenQueue: boolean;
  hasPower: boolean;   // power move enabled in config
  powerUsed: boolean;   // has this player used their power move?
  powerModeActive: boolean;
  onPowerClick: () => void;
}

/**
 * Shows a player's token, piece dots, score, and vanish warning.
 */
export function PlayerPanel({
  player, queue, limit, score, isActive,
  isAI, aiThinking, vsComputer, hiddenQueue,
  hasPower, powerUsed, powerModeActive, onPowerClick,
}: PlayerPanelProps) {
  const maxPieces = limit - 1;
  const aboutToVanish = !hiddenQueue && queue.length === maxPieces;
  const label = vsComputer ? (player === "X" ? "You" : "🤖 AI") : player;

  return (
    <div style={{
      flex: 1,
      padding: "10px 12px",
      borderRadius: 14,
      textAlign: "center",
      background: isActive ? PLAYER_BG[player] : "rgba(255,255,255,0.02)",
      border: `1.5px solid ${isActive ? PLAYER_BORDER[player] : "rgba(255,255,255,0.06)"}`,
      transform: isActive ? "scale(1.03)" : "scale(0.97)",
      opacity: isActive ? 1 : 0.55,
      transition: "all 0.25s",
    }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 5, justifyContent: "center" }}>
        <span style={{ color: PLAYER_COLOR[player], fontWeight: 800, fontSize: 20 }}>{player}</span>
        <span style={{ color: "#475569", fontSize: 11, fontWeight: 600 }}>×{score}</span>
      </div>

      <p style={{ color: isActive ? PLAYER_COLOR[player] : "#64748b", fontSize: 11, margin: "3px 0", fontWeight: 600 }}>
        {label}{isAI && isActive && aiThinking && " 🤔"}
      </p>

      {/* Piece dots — shown as filled/empty; order hidden if hiddenQueue */}
      <div style={{ display: "flex", gap: 3, justifyContent: "center", marginTop: 5, flexWrap: "wrap" }}>
        {Array.from({ length: maxPieces }).map((_, i) => {
          const filled = i < queue.length;
          // In hidden mode, filled dots are all the same (no positional meaning shown)
          return (
            <div key={i} style={{
              width: 8, height: 8, borderRadius: "50%",
              background: filled ? PLAYER_COLOR[player] : "rgba(255,255,255,0.08)",
              boxShadow: filled ? `0 0 6px ${PLAYER_COLOR[player]}` : "none",
              transition: "all 0.3s",
              // In hidden mode, no warning colour — intentionally opaque
            }} />
          );
        })}
      </div>

      {/* Vanish warning or hidden label */}
      <p style={{
        color: aboutToVanish && isActive ? "#fb923c" : hiddenQueue && isActive ? "#64748b" : "#334155",
        fontSize: 9,
        marginTop: 4,
        animation: aboutToVanish && isActive ? "warn 1.2s infinite" : "none",
      }}>
        {hiddenQueue
          ? (isActive ? "👁 vanish hidden" : "")
          : (aboutToVanish && isActive ? "⚠ next move vanishes!" : `vanish on move ${limit}`)
        }
      </p>

      {/* Power move button */}
      {hasPower && !isAI && (
        <button
          onClick={onPowerClick}
          disabled={powerUsed || !isActive}
          style={{
            marginTop: 6,
            padding: "3px 10px",
            borderRadius: 20,
            fontSize: 10,
            fontWeight: 700,
            cursor: powerUsed || !isActive ? "default" : "pointer",
            background: powerModeActive && isActive
              ? "rgba(251,113,133,0.3)"
              : powerUsed
                ? "rgba(255,255,255,0.03)"
                : "rgba(251,113,133,0.12)",
            border: `1px solid ${powerModeActive && isActive ? "rgba(251,113,133,0.8)" :
                powerUsed ? "rgba(255,255,255,0.06)" :
                  "rgba(251,113,133,0.4)"
              }`,
            color: powerUsed ? "#374151" : powerModeActive && isActive ? "#fb7185" : "#fca5a5",
            transition: "all 0.2s",
          }}
        >
          {powerUsed ? "⚡ used" : powerModeActive && isActive ? "⚡ select target" : "⚡ power"}
        </button>
      )}
    </div>
  );
}
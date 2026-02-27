import { PLAYER_COLOR } from "../../constants";
import type { Player } from "../../types";

interface GameStatusProps {
  winner: Player | null;
  current: Player;
  aiThinking: boolean;
  vsComputer: boolean;
}

/**
 * Displays current turn, AI thinking state, or the winner banner.
 */
export function GameStatus({ winner, current, aiThinking, vsComputer }: GameStatusProps) {
  const turnLabel = vsComputer
    ? current === "X" ? "Your" : "AI's"
    : `${current}'s`;

  const winnerLabel = winner
    ? vsComputer
      ? winner === "X" ? "You win! 🎉" : "AI wins! 🤖"
      : `${winner} wins! 🎉`
    : "";

  return (
    <div style={{ height: 48, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
      {winner ? (
        <p
          style={{
            color: PLAYER_COLOR[winner],
            fontWeight: 900,
            fontSize: 26,
            textShadow: `0 0 24px ${PLAYER_COLOR[winner]}`,
            animation: "popIn 0.3s ease",
            margin: 0,
          }}
        >
          {winnerLabel}
        </p>
      ) : aiThinking ? (
        <p style={{ color: "#a78bfa", fontSize: 13, animation: "thinking 0.6s infinite" }}>
          🤖 AI is thinking...
        </p>
      ) : (
        <p style={{ color: "#6b7280", fontSize: 13 }}>
          <span style={{ color: PLAYER_COLOR[current], fontWeight: 700 }}>{turnLabel}</span> turn
        </p>
      )}
    </div>
  );
}
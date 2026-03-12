import { PLAYER_COLOR } from "../../constants";
import type { Player } from "../../types";

interface GameStatusProps {
  winner: Player | null;
  current: Player;
  aiThinking: boolean;
  vsComputer: boolean;
  powerModeActive: boolean;
  ghostJustFired: boolean;
  isDraw: boolean;
}

export function GameStatus({
  winner, current, aiThinking, vsComputer, powerModeActive, ghostJustFired, isDraw,
}: GameStatusProps) {
  const turnLabel = vsComputer
    ? (current === "X" ? "Your" : "AI's")
    : `${current}'s`;

  const winnerLabel = winner
    ? vsComputer
      ? (winner === "X" ? "You win! 🎉" : "AI wins! 🤖")
      : `${winner} wins! 🎉`
    : "";

  return (
    <div style={{ height: 44, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
      {isDraw ? (
        <p style={{
          color: "#fcd34d", fontWeight: 900, fontSize: 24,
          textShadow: "0 0 24px #fcd34d", animation: "popIn 0.3s ease", margin: 0
        }}>
          Draw! 🤝
        </p>
      ) : winner ? (
        <p style={{
          color: PLAYER_COLOR[winner], fontWeight: 900, fontSize: 24,
          textShadow: `0 0 24px ${PLAYER_COLOR[winner]}`, animation: "popIn 0.3s ease", margin: 0
        }}>
          {winnerLabel}
        </p>
      ) : powerModeActive ? (
        <p style={{ color: "#fb7185", fontSize: 13, animation: "warn 1s infinite" }}>
          ⚡ Click an opponent piece to remove it
        </p>
      ) : ghostJustFired ? (
        <p style={{ color: "#fcd34d", fontSize: 13, animation: "popIn 0.3s ease" }}>
          👻 Ghost turn! {vsComputer ? (current === "X" ? "You go" : "AI goes") : `${current} goes`} again
        </p>
      ) : aiThinking ? (
        <p style={{ color: "#a78bfa", fontSize: 13, animation: "thinking 0.6s infinite" }}>🤖 AI is thinking...</p>
      ) : (
        <p style={{ color: "#6b7280", fontSize: 13 }}>
          <span style={{ color: PLAYER_COLOR[current], fontWeight: 700 }}>{turnLabel}</span> turn
        </p>
      )}
    </div>
  );
}
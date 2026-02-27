import { PLAYER_COLOR } from "../../constants";
import type { LogEntry } from "../../types";

interface MoveLogProps {
  log: LogEntry[];
  vsComputer: boolean;
}

/**
 * Shows the last N moves with vanish events highlighted.
 */
export function MoveLog({ log, vsComputer }: MoveLogProps) {
  if (!log.length) return null;

  return (
    <div
      style={{
        width: "100%",
        marginBottom: 16,
        padding: "10px 14px",
        borderRadius: 12,
        background: "rgba(255,255,255,0.02)",
        border: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      {log.map((h, i) => {
        const playerLabel = vsComputer ? (h.player === "X" ? "You" : "AI") : h.player;
        return (
          <p key={i} style={{ color: "#374151", fontSize: 11, lineHeight: 1.8, margin: 0 }}>
            <span style={{ color: PLAYER_COLOR[h.player] }}>{playerLabel}</span>
            {" "}placed on cell {h.placed}
            {h.vanished !== null && (
              <span style={{ color: "#f97316" }}> · cell {h.vanished} vanished</span>
            )}
          </p>
        );
      })}
    </div>
  );
}
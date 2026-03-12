import { PLAYER_COLOR } from "../../constants";
import type { LogEntry } from "../../types";

interface MoveLogProps {
  log: LogEntry[];
  vsComputer: boolean;
}

export function MoveLog({ log, vsComputer }: MoveLogProps) {
  if (!log.length) return null;

  return (
    <div style={{
      width: "100%", marginBottom: 12,
      padding: "8px 12px", borderRadius: 10,
      background: "rgba(255,255,255,0.02)",
      border: "1px solid rgba(255,255,255,0.05)",
      maxHeight: 120, overflowY: "auto",
    }}>
      {log.map((h, i) => {
        const pLabel = vsComputer ? (h.player === "X" ? "You" : "AI") : h.player;
        return (
          <p key={i} style={{ color: "#374151", fontSize: 10, lineHeight: 1.8, margin: 0 }}>
            <span style={{ color: PLAYER_COLOR[h.player] }}>{pLabel}</span>
            {h.powered
              ? <span style={{ color: "#fb7185" }}> ⚡ removed piece at {h.placed}</span>
              : <> placed on {h.placed}</>
            }
            {h.vanished !== null && (
              <span style={{ color: "#f97316" }}> · {h.ghost ? "random" : "oldest"} piece {h.vanished} vanished</span>
            )}
            {h.blocked !== null && (
              <span style={{ color: "#ef4444" }}> · cell {h.blocked + 1} blocked 🔒</span>
            )}
            {h.ghost && !h.powered && (
              <span style={{ color: "#fcd34d" }}> · 👻 ghost turn!</span>
            )}
          </p>
        );
      })}
    </div>
  );
}
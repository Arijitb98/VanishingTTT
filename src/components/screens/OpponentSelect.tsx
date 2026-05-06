import { useState } from "react";
import { OPPONENT_OPTIONS } from "../../constants";
import { rootStyle, titleStyle, subtitleStyle } from "../../constants/styles";
import type { OpponentMode } from "../../types";

interface OpponentSelectProps {
  onSelect: (mode: OpponentMode) => void;
}

/**
 * First screen: choose friend or computer opponent.
 */
export function OpponentSelect({ onSelect }: OpponentSelectProps) {
  const [hovered, setHovered] = useState<OpponentMode | null>(null);

  return (
    <div style={{ ...rootStyle, justifyContent: "center", minHeight: "100vh" }}>
      <div style={{ textAlign: "center", marginBottom: 48 }}>
        <h1 style={titleStyle}>VANISHING</h1>
        <p style={subtitleStyle}>TIC · TAC · TOE</p>
        <p style={{ color: "#334155", fontSize: 12, marginTop: 16, letterSpacing: "0.05em" }}>
          Pieces disappear — strategy evolves
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%", marginBottom: 32 }}>
        {OPPONENT_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            onClick={() => onSelect(opt.id)}
            onMouseEnter={() => setHovered(opt.id)}
            onMouseLeave={() => setHovered(null)}
            style={{
              display: "flex", alignItems: "center", gap: 16,
              padding: "18px 20px", borderRadius: 14, textAlign: "left",
              background: hovered === opt.id ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.03)",
              border: `1.5px solid ${hovered === opt.id ? opt.accent + "70" : "rgba(255,255,255,0.08)"}`,
              cursor: "pointer", transition: "all 0.2s",
              boxShadow: hovered === opt.id ? `0 4px 24px ${opt.accent}25` : "none",
            }}
          >
            <span style={{
              fontSize: 30, width: 48, height: 48, borderRadius: 12,
              background: hovered === opt.id ? `${opt.accent}18` : "rgba(255,255,255,0.04)",
              border: `1px solid ${hovered === opt.id ? opt.accent + "40" : "rgba(255,255,255,0.06)"}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s", flexShrink: 0,
            }}>{opt.icon}</span>
            <div style={{ flex: 1 }}>
              <p style={{ color: hovered === opt.id ? opt.accent : "#e2e8f0", fontWeight: 700, fontSize: 15, margin: 0, transition: "color 0.2s" }}>
                {opt.title}
              </p>
              <p style={{ color: "#64748b", fontSize: 12, margin: "4px 0 0" }}>{opt.desc}</p>
            </div>
            <span style={{
              color: hovered === opt.id ? opt.accent : "#334155", fontSize: 18,
              transition: "all 0.2s", transform: hovered === opt.id ? "translateX(4px)" : "none",
            }}>→</span>
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
        {["#38bdf8", "#818cf8", "#f472b6"].map((c, i) => (
          <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: c, opacity: 0.35 }} />
        ))}
      </div>
    </div>
  );
}
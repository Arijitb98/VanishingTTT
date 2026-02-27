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
    <div style={rootStyle}>
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <h1 style={titleStyle}>VANISHING</h1>
        <p style={subtitleStyle}>TIC · TAC · TOE</p>
      </div>

      <p style={{ color: "#4b5563", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 12 }}>
        Who are you playing against?
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%", marginBottom: 32 }}>
        {OPPONENT_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            onClick={() => onSelect(opt.id)}
            onMouseEnter={() => setHovered(opt.id)}
            onMouseLeave={() => setHovered(null)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              padding: "20px 24px",
              borderRadius: 20,
              textAlign: "left",
              background: hovered === opt.id ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.03)",
              border: `1.5px solid ${hovered === opt.id ? opt.accent + "80" : "rgba(255,255,255,0.08)"}`,
              cursor: "pointer",
              transition: "all 0.2s",
              boxShadow: hovered === opt.id ? `0 0 30px ${opt.accent}22` : "none",
            }}
          >
            <span style={{ fontSize: 36 }}>{opt.icon}</span>
            <div>
              <p style={{ color: hovered === opt.id ? opt.accent : "#e2d9f3", fontWeight: 800, fontSize: 16, margin: 0, transition: "color 0.2s" }}>
                {opt.title}
              </p>
              <p style={{ color: "#6b7280", fontSize: 12, margin: "4px 0 0" }}>{opt.desc}</p>
            </div>
            <span
              style={{
                marginLeft: "auto",
                color: hovered === opt.id ? opt.accent : "#374151",
                fontSize: 20,
                transition: "all 0.2s",
                transform: hovered === opt.id ? "translateX(4px)" : "none",
              }}
            >
              →
            </span>
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
        {["#67e8f9", "#a78bfa", "#fb7185"].map((c, i) => (
          <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: c, opacity: 0.4 }} />
        ))}
      </div>
    </div>
  );
}
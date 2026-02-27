import { useState } from "react";
import { PRESETS, DIFFICULTIES, TAG_STYLE, PLAYER_COLOR } from "../../constants";
import { rootStyle, labelStyle, backBtnStyle, primaryBtnStyle } from "../../constants/styles";
import type { Player, Difficulty, GameConfig, PlayerLimits } from "../../types";

interface SettingsProps {
  vsComputer: boolean;
  onStart: (config: GameConfig) => void;
  onBack: () => void;
}

/**
 * Second screen: pick difficulty (vs computer), game mode preset, and custom limits.
 */
export function Settings({ vsComputer, onStart, onBack }: SettingsProps) {
  const [sel, setSel]   = useState<string>("classic");
  const [cx, setCx]     = useState<number>(4);
  const [co, setCo]     = useState<number>(3);
  const [diff, setDiff] = useState<Difficulty>("medium");

  const preset = PRESETS.find((p) => p.id === sel);
  const limits: PlayerLimits = sel === "custom" ? { X: cx, O: co } : (preset?.limits ?? { X: 4, O: 4 });

  const customSliders: { p: Player; val: number; set: (v: number) => void }[] = [
    { p: "X", val: cx, set: setCx },
    { p: "O", val: co, set: setCo },
  ];

  return (
    <div style={rootStyle}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
        <button onClick={onBack} style={backBtnStyle}>← Back</button>
        <div>
          <h1 style={{ color: "#e2d9f3", fontSize: 20, fontWeight: 900, letterSpacing: -1, margin: 0 }}>
            {vsComputer ? "🤖 vs Computer" : "👥 vs Friend"}
          </h1>
          <p style={{ color: "#6b7280", fontSize: 11, margin: 0 }}>Choose your game mode</p>
        </div>
      </div>

      {/* Difficulty (vs computer only) */}
      {vsComputer && (
        <div style={{ marginBottom: 20 }}>
          <p style={labelStyle}>Difficulty</p>
          <div style={{ display: "flex", gap: 10 }}>
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                onClick={() => setDiff(d.id)}
                style={{
                  flex: 1,
                  padding: "10px 8px",
                  borderRadius: 14,
                  cursor: "pointer",
                  background: diff === d.id ? "rgba(124,58,237,0.25)" : "rgba(255,255,255,0.03)",
                  border: `1.5px solid ${diff === d.id ? "rgba(124,58,237,0.7)" : "rgba(255,255,255,0.07)"}`,
                  transition: "all 0.2s",
                }}
              >
                <div style={{ fontSize: 18 }}>{d.emoji}</div>
                <div style={{ color: diff === d.id ? "#e2d9f3" : "#9ca3af", fontWeight: 700, fontSize: 12, marginTop: 4 }}>{d.label}</div>
                <div style={{ color: "#4b5563", fontSize: 10, marginTop: 2 }}>{d.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Game mode presets */}
      <p style={labelStyle}>Game mode</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
        {PRESETS.map((p) => {
          const t = TAG_STYLE[p.tag];
          const active = sel === p.id;
          return (
            <button
              key={p.id}
              onClick={() => setSel(p.id)}
              style={{
                textAlign: "left",
                padding: "14px 16px",
                borderRadius: 16,
                cursor: "pointer",
                background: active ? "rgba(124,58,237,0.2)" : "rgba(255,255,255,0.03)",
                border: `1.5px solid ${active ? "rgba(124,58,237,0.7)" : "rgba(255,255,255,0.07)"}`,
                transition: "all 0.2s",
                boxShadow: active ? "0 0 20px rgba(124,58,237,0.2)" : "none",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <span style={{ color: active ? "#e2d9f3" : "#9ca3af", fontWeight: 700, fontSize: 13 }}>{p.label}</span>
                <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 20, background: t.bg, border: `1px solid ${t.border}`, color: t.color, fontWeight: 600 }}>
                  {p.tag}
                </span>
              </div>
              <p style={{ color: "#6b7280", fontSize: 12, lineHeight: 1.5, margin: 0 }}>{p.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Custom sliders */}
      {sel === "custom" && (
        <div style={{ marginBottom: 20, padding: "16px 20px", borderRadius: 16, background: "rgba(255,255,255,0.03)", border: "1.5px solid rgba(255,255,255,0.07)" }}>
          <p style={labelStyle}>Per-player move limit</p>
          {customSliders.map(({ p, val, set }) => (
            <div key={p} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <span style={{ color: PLAYER_COLOR[p], fontWeight: 900, fontSize: 18, width: 20 }}>{p}</span>
              <input
                type="range"
                min={2}
                max={6}
                value={val}
                onChange={(e) => set(Number(e.target.value))}
                style={{ flex: 1, accentColor: PLAYER_COLOR[p], cursor: "pointer" }}
              />
              <span style={{ color: PLAYER_COLOR[p], fontWeight: 700, fontSize: 13, width: 60, textAlign: "right" }}>{val} moves</span>
            </div>
          ))}
        </div>
      )}

      {/* Limit summary */}
      <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
        {(["X", "O"] as Player[]).map((p) => (
          <div key={p} style={{ flex: 1, display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 14, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <span style={{ color: PLAYER_COLOR[p], fontWeight: 900, fontSize: 22 }}>
              {vsComputer ? (p === "X" ? "You" : "🤖") : p}
            </span>
            <div>
              <p style={{ color: "#4b5563", fontSize: 10, margin: 0 }}>max pieces</p>
              <p style={{ color: "#e2d9f3", fontWeight: 900, fontSize: 20, margin: 0 }}>{limits[p] - 1}</p>
            </div>
            <div style={{ marginLeft: "auto", textAlign: "right" }}>
              <p style={{ color: "#4b5563", fontSize: 10, margin: 0 }}>vanish on</p>
              <p style={{ color: PLAYER_COLOR[p], fontWeight: 700, fontSize: 13, margin: 0 }}>move {limits[p]}</p>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => onStart({ limits, diff, vsComputer })}
        style={primaryBtnStyle}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        Start Game
      </button>
    </div>
  );
}
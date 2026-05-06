import { useState } from "react";
import { PRESETS, DIFFICULTIES, TAG_STYLE, PLAYER_COLOR, DEFAULT_TWISTS } from "../../constants";
import { rootStyle, labelStyle, backBtnStyle, primaryBtnStyle } from "../../constants/styles";
import type { Player, Difficulty, GameConfig, PlayerLimits, RuleTwists, MinWinLines } from "../../types";

interface SettingsProps {
  vsComputer: boolean;
  onStart: (config: GameConfig) => void;
  onBack: () => void;
}

interface ToggleRowProps {
  label: string;
  desc: string;
  value: boolean;
  onChange: (v: boolean) => void;
  accent?: string;
}

function ToggleRow({ label, desc, value, onChange, accent = "#818cf8" }: ToggleRowProps) {
  return (
    <div
      onClick={() => onChange(!value)}
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "12px 14px", borderRadius: 10, marginBottom: 8,
        background: value ? `${accent}18` : "rgba(255,255,255,0.03)",
        border: `1px solid ${value ? accent + "55" : "rgba(255,255,255,0.07)"}`,
        cursor: "pointer", transition: "all 0.2s", userSelect: "none",
      }}
    >
      <div style={{ flex: 1, marginRight: 12 }}>
        <p style={{ color: value ? "#f1f5f9" : "#94a3b8", fontWeight: 600, fontSize: 13, margin: 0 }}>{label}</p>
        <p style={{ color: "#475569", fontSize: 11, margin: "3px 0 0", lineHeight: 1.4 }}>{desc}</p>
      </div>
      <div style={{
        width: 38, height: 21, borderRadius: 11, flexShrink: 0,
        background: value ? accent : "rgba(255,255,255,0.1)",
        position: "relative", transition: "background 0.2s",
      }}>
        <div style={{
          position: "absolute", top: 3, borderRadius: "50%",
          width: 15, height: 15, background: "white",
          left: value ? 20 : 3, transition: "left 0.2s",
          boxShadow: "0 1px 3px rgba(0,0,0,0.4)",
        }} />
      </div>
    </div>
  );
}

export function Settings({ vsComputer, onStart, onBack }: SettingsProps) {
  const [sel, setSel] = useState<string>("classic");
  const [cx, setCx] = useState<number>(5);
  const [co, setCo] = useState<number>(5);
  const [diff, setDiff] = useState<Difficulty>("medium");
  const [minWinLines, setMinWinLines] = useState<MinWinLines>(1);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [hiddenQueue, setHiddenQueue] = useState(false);
  const [randomVanish, setRandomVanish] = useState(false);
  const [twists, setTwists] = useState<RuleTwists>({ ...DEFAULT_TWISTS });

  const setTwist = (key: keyof RuleTwists) => (v: boolean) =>
    setTwists((t) => ({ ...t, [key]: v }));

  const preset = PRESETS.find((p) => p.id === sel);
  const limits: PlayerLimits = sel === "custom" ? { X: cx, O: co } : (preset?.limits ?? { X: 5, O: 5 });

  const customSliders: { p: Player; val: number; set: (v: number) => void }[] = [
    { p: "X", val: cx, set: setCx },
    { p: "O", val: co, set: setCo },
  ];

  // Count active advanced options for badge
  const advancedCount = [hiddenQueue, randomVanish, twists.ghostTurn, twists.powerMove, twists.shrinkingBoard].filter(Boolean).length;

  return (
    <div style={{ ...rootStyle, overflowY: "auto" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <button onClick={onBack} style={backBtnStyle}>← Back</button>
        <div>
          <h1 style={{ color: "#f1f5f9", fontSize: 18, fontWeight: 800, letterSpacing: -0.5, margin: 0 }}>
            {vsComputer ? "🤖 vs Computer" : "👥 vs Friend"}
          </h1>
          <p style={{ color: "#64748b", fontSize: 12, margin: 0 }}>Configure your game</p>
        </div>
      </div>

      {/* Difficulty — only for AI */}
      {vsComputer && (
        <div style={{ marginBottom: 20 }}>
          <p style={labelStyle}>AI Difficulty</p>
          <div style={{ display: "flex", gap: 8 }}>
            {DIFFICULTIES.map((d) => (
              <button key={d.id} onClick={() => setDiff(d.id)} style={{
                flex: 1, padding: "10px 6px", borderRadius: 10, cursor: "pointer",
                background: diff === d.id ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.03)",
                border: `1.5px solid ${diff === d.id ? "rgba(99,102,241,0.6)" : "rgba(255,255,255,0.08)"}`,
                transition: "all 0.2s",
              }}>
                <div style={{ fontSize: 18 }}>{d.emoji}</div>
                <div style={{ color: diff === d.id ? "#c7d2fe" : "#64748b", fontWeight: 700, fontSize: 12, marginTop: 4 }}>{d.label}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Game Mode */}
      <div style={{ marginBottom: 20 }}>
        <p style={labelStyle}>Game Mode</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {PRESETS.map((p) => {
            const t = TAG_STYLE[p.tag];
            const active = sel === p.id;
            return (
              <button key={p.id} onClick={() => setSel(p.id)} style={{
                textAlign: "left", padding: "12px 14px", borderRadius: 12, cursor: "pointer",
                background: active ? "rgba(99,102,241,0.15)" : "rgba(255,255,255,0.03)",
                border: `1.5px solid ${active ? "rgba(99,102,241,0.55)" : "rgba(255,255,255,0.07)"}`,
                transition: "all 0.2s",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 5 }}>
                  <span style={{ color: active ? "#e2e8f0" : "#94a3b8", fontWeight: 700, fontSize: 13 }}>{p.label}</span>
                  <span style={{
                    fontSize: 9, padding: "2px 7px", borderRadius: 20,
                    background: t.bg, border: `1px solid ${t.border}`, color: t.color, fontWeight: 700
                  }}>{p.tag}</span>
                </div>
                <p style={{ color: "#475569", fontSize: 11, lineHeight: 1.45, margin: 0 }}>{p.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom sliders — only when "Custom" preset selected */}
      {sel === "custom" && (
        <div style={{
          marginBottom: 20, padding: "14px 16px", borderRadius: 12,
          background: "rgba(99,102,241,0.07)", border: "1px solid rgba(99,102,241,0.2)",
        }}>
          <p style={labelStyle}>Per-player move limit</p>
          {customSliders.map(({ p, val, set }) => (
            <div key={p} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
              <span style={{ color: PLAYER_COLOR[p], fontWeight: 800, fontSize: 15, width: 18 }}>{p}</span>
              <input type="range" min={3} max={7} value={val} onChange={(e) => set(Number(e.target.value))}
                style={{ flex: 1, accentColor: PLAYER_COLOR[p], cursor: "pointer" }} />
              <span style={{ color: PLAYER_COLOR[p], fontWeight: 700, fontSize: 13, width: 60, textAlign: "right" }}>{val} moves</span>
            </div>
          ))}
        </div>
      )}

      {/* Piece limit summary */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {(["X", "O"] as Player[]).map((p) => (
          <div key={p} style={{
            flex: 1, padding: "10px 14px", borderRadius: 10,
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
            display: "flex", alignItems: "center", gap: 10,
          }}>
            <span style={{ color: PLAYER_COLOR[p], fontWeight: 800, fontSize: 18 }}>
              {vsComputer ? (p === "X" ? "You" : "🤖") : p}
            </span>
            <div>
              <p style={{ color: "#475569", fontSize: 10, margin: 0 }}>max on board</p>
              <p style={{ color: "#f1f5f9", fontWeight: 800, fontSize: 18, margin: 0 }}>{limits[p] - 1}</p>
            </div>
            <div style={{ marginLeft: "auto", textAlign: "right" }}>
              <p style={{ color: "#475569", fontSize: 10, margin: 0 }}>vanish at</p>
              <p style={{ color: PLAYER_COLOR[p], fontWeight: 700, fontSize: 12, margin: 0 }}>move {limits[p]}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Advanced Options (collapsible) */}
      <button
        onClick={() => setShowAdvanced((v) => !v)}
        style={{
          width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "11px 14px", borderRadius: 10, cursor: "pointer", marginBottom: 8,
          background: showAdvanced ? "rgba(99,102,241,0.1)" : "rgba(255,255,255,0.03)",
          border: `1px solid ${showAdvanced ? "rgba(99,102,241,0.35)" : "rgba(255,255,255,0.07)"}`,
          transition: "all 0.2s",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: "#94a3b8", fontWeight: 700, fontSize: 13 }}>⚙ Advanced Options</span>
          {advancedCount > 0 && (
            <span style={{
              fontSize: 10, padding: "1px 7px", borderRadius: 20, fontWeight: 700,
              background: "rgba(99,102,241,0.25)", color: "#a5b4fc",
            }}>
              {advancedCount} active
            </span>
          )}
        </div>
        <span style={{ color: "#475569", fontSize: 14 }}>{showAdvanced ? "▲" : "▼"}</span>
      </button>

      {showAdvanced && (
        <div style={{
          padding: "14px 14px 6px", borderRadius: 10, marginBottom: 16,
          background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)",
        }}>
          <p style={{ ...labelStyle, marginBottom: 12 }}>Chaos Modifiers</p>
          <ToggleRow
            label="🎲 Random Vanish"
            desc="30% chance a random piece vanishes instead of the oldest"
            value={randomVanish}
            onChange={setRandomVanish}
            accent="#f97316"
          />
          <ToggleRow
            label="👁 Hidden Queue"
            desc="Can't see which piece vanishes next — plan blind"
            value={hiddenQueue}
            onChange={setHiddenQueue}
            accent="#38bdf8"
          />

          <p style={{ ...labelStyle, marginTop: 14, marginBottom: 12 }}>Rule Twists</p>
          <ToggleRow
            label="👻 Ghost Turn"
            desc="20% chance a player gets to move twice in a row"
            value={twists.ghostTurn}
            onChange={setTwist("ghostTurn")}
          />
          <ToggleRow
            label="⚡ Power Move"
            desc="Each player gets one chance to remove any opponent piece"
            value={twists.powerMove}
            onChange={setTwist("powerMove")}
          />
          <ToggleRow
            label="🔒 Shrinking Board"
            desc="Every 6 moves, a random empty cell becomes permanently blocked"
            value={twists.shrinkingBoard}
            onChange={setTwist("shrinkingBoard")}
          />

          {/* Min win lines — only relevant with Shrinking Board */}
          {twists.shrinkingBoard && (
            <div style={{ marginTop: 10, marginBottom: 8 }}>
              <p style={{ ...labelStyle, marginBottom: 8 }}>Min win lines to keep</p>
              <div style={{ display: "flex", gap: 6 }}>
                {([1, 2, 3] as MinWinLines[]).map((v) => {
                  const active = minWinLines === v;
                  return (
                    <button
                      key={v}
                      onClick={() => setMinWinLines(v)}
                      style={{
                        flex: 1, padding: "7px 0", borderRadius: 8, fontWeight: 700,
                        fontSize: 12, cursor: "pointer", transition: "all 0.15s",
                        border: `1px solid ${active ? "rgba(251,146,60,0.7)" : "rgba(255,255,255,0.08)"}`,
                        background: active ? "rgba(251,146,60,0.18)" : "rgba(255,255,255,0.03)",
                        color: active ? "#fdba74" : "#64748b",
                      }}
                    >
                      {v} line{v > 1 ? "s" : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <button
        onClick={() => onStart({ limits, diff, vsComputer, hiddenQueue, randomVanish, twists, minWinLines })}
        style={{ ...primaryBtnStyle, flex: "none", width: "100%", marginTop: 16 }}
        onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.02)"; e.currentTarget.style.boxShadow = "0 6px 28px rgba(99,102,241,0.5)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(99,102,241,0.35)"; }}
      >
        Start Game →
      </button>
    </div>
  );
}

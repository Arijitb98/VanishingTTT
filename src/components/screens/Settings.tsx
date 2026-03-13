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

function ToggleRow({ label, desc, value, onChange, accent = "#a78bfa" }: ToggleRowProps) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "10px 14px", borderRadius: 12, marginBottom: 8,
      background: value ? `rgba(${accent === "#a78bfa" ? "167,139,250" : "245,158,11"},0.08)` : "rgba(255,255,255,0.03)",
      border: `1px solid ${value ? accent + "50" : "rgba(255,255,255,0.07)"}`,
      transition: "all 0.2s",
    }}>
      <div>
        <p style={{ color: value ? "#e2d9f3" : "#9ca3af", fontWeight: 700, fontSize: 12, margin: 0 }}>{label}</p>
        <p style={{ color: "#4b5563", fontSize: 10, margin: "2px 0 0" }}>{desc}</p>
      </div>
      <button
        onClick={() => onChange(!value)}
        style={{
          width: 40, height: 22, borderRadius: 11, border: "none",
          cursor: "pointer", transition: "all 0.2s", position: "relative",
          background: value ? `linear-gradient(135deg, ${accent}, #4f46e5)` : "rgba(255,255,255,0.1)",
          flexShrink: 0,
        }}
      >
        <div style={{
          position: "absolute", top: 3, borderRadius: "50%",
          width: 16, height: 16,
          background: "white",
          left: value ? 21 : 3,
          transition: "left 0.2s",
          boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
        }} />
      </button>
    </div>
  );
}

export function Settings({ vsComputer, onStart, onBack }: SettingsProps) {
  const [sel, setSel] = useState<string>("classic");
  const [cx, setCx] = useState<number>(5);
  const [co, setCo] = useState<number>(5);
  const [diff, setDiff] = useState<Difficulty>("medium");
  const [minWinLines, setMinWinLines] = useState<MinWinLines>(1);

  // New feature toggles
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

  return (
    <div style={{ ...rootStyle, overflowY: "auto" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
        <button onClick={onBack} style={backBtnStyle}>← Back</button>
        <div>
          <h1 style={{ color: "#e2d9f3", fontSize: 18, fontWeight: 900, letterSpacing: -1, margin: 0 }}>
            {vsComputer ? "🤖 vs Computer" : "👥 vs Friend"}
          </h1>
          <p style={{ color: "#6b7280", fontSize: 11, margin: 0 }}>Customise your game</p>
        </div>
      </div>

      {/* Difficulty */}
      {vsComputer && (
        <div style={{ marginBottom: 18 }}>
          <p style={labelStyle}>Difficulty</p>
          <div style={{ display: "flex", gap: 8 }}>
            {DIFFICULTIES.map((d) => (
              <button key={d.id} onClick={() => setDiff(d.id)} style={{
                flex: 1, padding: "9px 6px", borderRadius: 12, cursor: "pointer",
                background: diff === d.id ? "rgba(124,58,237,0.25)" : "rgba(255,255,255,0.03)",
                border: `1.5px solid ${diff === d.id ? "rgba(124,58,237,0.7)" : "rgba(255,255,255,0.07)"}`,
                transition: "all 0.2s",
              }}>
                <div style={{ fontSize: 16 }}>{d.emoji}</div>
                <div style={{ color: diff === d.id ? "#e2d9f3" : "#9ca3af", fontWeight: 700, fontSize: 11, marginTop: 3 }}>{d.label}</div>
                <div style={{ color: "#4b5563", fontSize: 9, marginTop: 1 }}>{d.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Game mode */}
      <p style={labelStyle}>Game mode</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
        {PRESETS.map((p) => {
          const t = TAG_STYLE[p.tag];
          const active = sel === p.id;
          return (
            <button key={p.id} onClick={() => setSel(p.id)} style={{
              textAlign: "left", padding: "12px 14px", borderRadius: 14, cursor: "pointer",
              background: active ? "rgba(124,58,237,0.2)" : "rgba(255,255,255,0.03)",
              border: `1.5px solid ${active ? "rgba(124,58,237,0.7)" : "rgba(255,255,255,0.07)"}`,
              transition: "all 0.2s",
              boxShadow: active ? "0 0 18px rgba(124,58,237,0.2)" : "none",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                <span style={{ color: active ? "#e2d9f3" : "#9ca3af", fontWeight: 700, fontSize: 12 }}>{p.label}</span>
                <span style={{
                  fontSize: 9, padding: "1px 6px", borderRadius: 20,
                  background: t.bg, border: `1px solid ${t.border}`, color: t.color, fontWeight: 600
                }}>{p.tag}</span>
              </div>
              <p style={{ color: "#6b7280", fontSize: 11, lineHeight: 1.4, margin: 0 }}>{p.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Custom sliders */}
      {sel === "custom" && (
        <div style={{
          marginBottom: 16, padding: "14px 16px", borderRadius: 14,
          background: "rgba(255,255,255,0.03)", border: "1.5px solid rgba(255,255,255,0.07)"
        }}>
          <p style={labelStyle}>Per-player move limit</p>
          {customSliders.map(({ p, val, set }) => (
            <div key={p} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <span style={{ color: PLAYER_COLOR[p], fontWeight: 900, fontSize: 16, width: 18 }}>{p}</span>
              <input type="range" min={3} max={7} value={val} onChange={(e) => set(Number(e.target.value))}
                style={{ flex: 1, accentColor: PLAYER_COLOR[p], cursor: "pointer" }} />
              <span style={{ color: PLAYER_COLOR[p], fontWeight: 700, fontSize: 12, width: 55, textAlign: "right" }}>{val} moves</span>
            </div>
          ))}
        </div>
      )}

      {/* Limit summary */}
      <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
        {(["X", "O"] as Player[]).map((p) => (
          <div key={p} style={{
            flex: 1, display: "flex", alignItems: "center", gap: 10,
            padding: "10px 14px", borderRadius: 12,
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)"
          }}>
            <span style={{ color: PLAYER_COLOR[p], fontWeight: 900, fontSize: 20 }}>
              {vsComputer ? (p === "X" ? "You" : "🤖") : p}
            </span>
            <div>
              <p style={{ color: "#4b5563", fontSize: 9, margin: 0 }}>max pieces</p>
              <p style={{ color: "#e2d9f3", fontWeight: 900, fontSize: 18, margin: 0 }}>{limits[p] - 1}</p>
            </div>
            <div style={{ marginLeft: "auto", textAlign: "right" }}>
              <p style={{ color: "#4b5563", fontSize: 9, margin: 0 }}>vanish on</p>
              <p style={{ color: PLAYER_COLOR[p], fontWeight: 700, fontSize: 12, margin: 0 }}>move {limits[p]}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Chaos Settings ─────────────────────────────────────── */}
      <p style={labelStyle}>Chaos modifiers</p>

      <ToggleRow
        label="🎲 Random Vanish"
        desc="30% chance a random piece vanishes instead of the oldest"
        value={randomVanish}
        onChange={setRandomVanish}
        accent="#f97316"
      />
      <ToggleRow
        label="👁 Hidden Queue"
        desc="Can't see which piece will vanish next — plan blind"
        value={hiddenQueue}
        onChange={setHiddenQueue}
        accent="#67e8f9"
      />

      <p style={{ ...labelStyle, marginTop: 14 }}>Rule twists</p>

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

      {/* Minimum win lines selector (only meaningful when shrinking board is on) */}
      <div style={{ marginTop: 8, marginBottom: 4 }}>
        <p style={{ ...labelStyle, marginBottom: 6 }}>Min win lines (shrink)</p>
        <div style={{ display: "flex", gap: 6 }}>
          {[1, 2, 3].map((v) => {
            const active = minWinLines === v;
            const disabled = !twists.shrinkingBoard;
            return (
              <button
                key={v}
                disabled={disabled}
                onClick={() => !disabled && setMinWinLines(v as MinWinLines)}
                style={{
                  flex: 1,
                  padding: "6px 0",
                  borderRadius: 999,
                  border: "1px solid",
                  borderColor: active ? "rgba(245,158,11,0.8)" : "rgba(255,255,255,0.08)",
                  background: disabled
                    ? "rgba(31,41,55,0.5)"
                    : active
                      ? "rgba(245,158,11,0.18)"
                      : "rgba(255,255,255,0.03)",
                  color: disabled ? "#4b5563" : active ? "#fcd34d" : "#9ca3af",
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: disabled ? "default" : "pointer",
                  transition: "all 0.15s",
                }}
              >
                {v} line{v > 1 ? "s" : ""}
              </button>
            );
          })}
        </div>
      </div>

      <button
			onClick={() => onStart({ limits, diff, vsComputer, hiddenQueue, randomVanish, twists, minWinLines })}
        style={{ ...primaryBtnStyle, marginTop: 20 }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        Start Game
      </button>
    </div>
  );
}
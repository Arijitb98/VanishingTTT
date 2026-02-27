import { useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Player = "X" | "O";
type Cell = Player | null;
type TagLabel = "Balanced" | "Chaotic" | "Handicap" | "Advanced";

interface PlayerLimits {
  X: number;
  O: number;
}

interface Preset {
  id: string;
  label: string;
  desc: string;
  limits: PlayerLimits | null;
  tag: TagLabel;
}

interface WinResult {
  winner: Player;
  line: [number, number, number];
}

interface GameState {
  board: Cell[];
  queues: Record<Player, number[]>;
  current: Player;
  winner: Player | null;
  winLine: number[];
  log: LogEntry[];
}

interface LogEntry {
  player: Player;
  placed: number;
  vanished: number | null;
}

interface TagStyle {
  bg: string;
  border: string;
  color: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const WINNING_COMBOS: [number, number, number][] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const PRESETS: Preset[] = [
  {
    id: "classic",
    label: "Classic Twist",
    desc: "Both players vanish after 4 moves",
    limits: { X: 4, O: 4 },
    tag: "Balanced",
  },
  {
    id: "tight",
    label: "Tight",
    desc: "Both players vanish after 3 moves — chaotic!",
    limits: { X: 3, O: 3 },
    tag: "Chaotic",
  },
  {
    id: "asym",
    label: "Asymmetric",
    desc: "X gets 4 moves, O only 3 — X has the edge",
    limits: { X: 4, O: 3 },
    tag: "Handicap",
  },
  {
    id: "custom",
    label: "Custom",
    desc: "Set each player's limit yourself",
    limits: null,
    tag: "Advanced",
  },
];

const TAG_STYLE: Record<TagLabel, TagStyle> = {
  Balanced: { bg: "rgba(99,102,241,0.15)",  border: "rgba(99,102,241,0.5)",  color: "#a5b4fc" },
  Chaotic:  { bg: "rgba(239,68,68,0.15)",   border: "rgba(239,68,68,0.5)",   color: "#fca5a5" },
  Handicap: { bg: "rgba(245,158,11,0.15)",  border: "rgba(245,158,11,0.5)",  color: "#fcd34d" },
  Advanced: { bg: "rgba(16,185,129,0.15)",  border: "rgba(16,185,129,0.5)",  color: "#6ee7b7" },
};

const PLAYER_COLOR: Record<Player, string> = { X: "#67e8f9", O: "#fb7185" };
const PLAYER_BG:    Record<Player, string> = { X: "rgba(34,211,238,0.08)", O: "rgba(251,113,133,0.08)" };
const PLAYER_BORDER:Record<Player, string> = { X: "rgba(34,211,238,0.4)",  O: "rgba(251,113,133,0.4)" };

// ─── Helpers ──────────────────────────────────────────────────────────────────

function checkWinner(board: Cell[]): WinResult | null {
  for (const [a, b, c] of WINNING_COMBOS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as Player, line: [a, b, c] };
    }
  }
  return null;
}

function freshState(): GameState {
  return {
    board: Array(9).fill(null) as Cell[],
    queues: { X: [], O: [] },
    current: "X",
    winner: null,
    winLine: [],
    log: [],
  };
}

// ─── Settings Screen ──────────────────────────────────────────────────────────

interface SettingsProps {
  onStart: (limits: PlayerLimits) => void;
}

function Settings({ onStart }: SettingsProps) {
  const [sel, setSel] = useState<string>("classic");
  const [cx, setCx] = useState<number>(4);
  const [co, setCo] = useState<number>(3);

  const preset = PRESETS.find((p) => p.id === sel)!;
  const limits: PlayerLimits = sel === "custom" ? { X: cx, O: co } : (preset.limits as PlayerLimits);

  const customSliders: Array<{ p: Player; val: number; set: (v: number) => void }> = [
    { p: "X", val: cx, set: setCx },
    { p: "O", val: co, set: setCo },
  ];

  return (
    <div
      className="min-h-screen flex flex-col items-stretch justify-start px-4"
      style={{
        width: "100%",
        minHeight: "100vh",
        background: "radial-gradient(ellipse at 30% 20%, #1a1040 0%, #0d0d1a 60%, #000 100%)",
        fontFamily: "Georgia, serif",
      }}
    >
      <div className="mb-10 text-center">
        <h1
          style={{
            color: "#e2d9f3", fontSize: 44, fontWeight: 900,
            letterSpacing: -2, margin: 0, textShadow: "0 0 40px #7c3aed88",
          }}
        >
          VANISHING
        </h1>
        <p style={{ color: "#7c5cbf", fontSize: 11, letterSpacing: "0.4em", textTransform: "uppercase", marginTop: 4 }}>
          Tic · Tac · Toe
        </p>
      </div>

      <div style={{ width: "100%", maxWidth: "100%" }}>
        <p style={{ color: "#4b5563", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 12 }}>
          Choose your mode
        </p>

        
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
          {PRESETS.map((p) => {
            const t = TAG_STYLE[p.tag];
            const active = sel === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSel(p.id)}
                style={{
                  textAlign: "left", padding: "14px 16px", borderRadius: 16,
                  background: active ? "rgba(124,58,237,0.2)" : "rgba(255,255,255,0.03)",
                  border: `1.5px solid ${active ? "rgba(124,58,237,0.7)" : "rgba(255,255,255,0.07)"}`,
                  cursor: "pointer", transition: "all 0.2s",
                  boxShadow: active ? "0 0 20px rgba(124,58,237,0.2)" : "none",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <span style={{ color: active ? "#e2d9f3" : "#9ca3af", fontWeight: 700, fontSize: 13 }}>{p.label}</span>
                  <span
                    style={{
                      fontSize: 10, padding: "2px 7px", borderRadius: 20,
                      background: t.bg, border: `1px solid ${t.border}`, color: t.color, fontWeight: 600,
                    }}
                  >
                    {p.tag}
                  </span>
                </div>
                <p style={{ color: "#6b7280", fontSize: 12, lineHeight: 1.5, margin: 0 }}>{p.desc}</p>
              </button>
            );
          })}
        </div>

        {sel === "custom" && (
          <div
            style={{
              marginBottom: 20, padding: "16px 20px", borderRadius: 16,
              background: "rgba(255,255,255,0.03)", border: "1.5px solid rgba(255,255,255,0.07)",
            }}
          >
            <p style={{ color: "#4b5563", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 14 }}>
              Per-player move limit
            </p>
            {customSliders.map(({ p, val, set }) => (
              <div key={p} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <span style={{ color: PLAYER_COLOR[p], fontWeight: 900, fontSize: 18, width: 20 }}>{p}</span>
                <input
                  type="range" min={2} max={6} value={val}
                  onChange={(e) => set(Number(e.target.value))}
                  style={{ flex: 1, accentColor: PLAYER_COLOR[p], cursor: "pointer" }}
                />
                <span style={{ color: PLAYER_COLOR[p], fontWeight: 700, fontSize: 13, width: 60, textAlign: "right" }}>
                  {val} moves
                </span>
              </div>
            ))}
            <p style={{ color: "#374151", fontSize: 11, marginTop: 8 }}>
              Oldest piece vanishes when a player exceeds their limit.
            </p>
          </div>
        )}

        {/* Summary */}
        {limits && (
          <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
            {(["X", "O"] as Player[]).map((p) => (
              <div
                key={p}
                style={{
                  flex: 1, display: "flex", alignItems: "center", gap: 12,
                  padding: "12px 16px", borderRadius: 14,
                  background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <span style={{ color: PLAYER_COLOR[p], fontWeight: 900, fontSize: 22 }}>{p}</span>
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
        )}

        <button
          onClick={() => onStart(limits)}
          style={{
            width: "100%", padding: "16px 0", borderRadius: 16, fontWeight: 900,
            fontSize: 14, letterSpacing: "0.15em", textTransform: "uppercase",
            background: "linear-gradient(135deg, #7c3aed, #4f46e5)", color: "white",
            border: "none", cursor: "pointer", boxShadow: "0 4px 30px rgba(124,58,237,0.5)",
            transition: "transform 0.15s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          Start Game
        </button>
      </div>
    </div>
  );
}

// ─── Game Screen ──────────────────────────────────────────────────────────────

interface GameProps {
  limits: PlayerLimits;
  onBack: () => void;
}

function Game({ limits, onBack }: GameProps) {
  const [state, setState] = useState<GameState>(freshState);
  const [score, setScore] = useState<Record<Player, number>>({ X: 0, O: 0 });
  const [fadingCell, setFadingCell] = useState<number | null>(null);
  const [popCell, setPopCell] = useState<number | null>(null);

  const { board, queues, current, winner, winLine, log } = state;

  const handleClick = (idx: number): void => {
    if (board[idx] || winner) return;

    const nb: Cell[] = [...board];
    const q: number[] = [...queues[current]];
    const limit = limits[current];

    nb[idx] = current;
    q.push(idx);
    setPopCell(idx);
    setTimeout(() => setPopCell(null), 300);

    const result = checkWinner(nb);
    if (result) {
      setState((s) => ({
        ...s,
        board: nb,
        queues: { ...s.queues, [current]: q },
        winner: result.winner,
        winLine: result.line,
      }));
      setScore((s) => ({ ...s, [result.winner]: s[result.winner] + 1 }));
      return;
    }

    let vanished: number | null = null;
    if (q.length >= limit) {
      vanished = q.shift()!;
      setFadingCell(vanished);
      setTimeout(() => setFadingCell(null), 450);
      nb[vanished] = null;
    }

    const nextPlayer: Player = current === "X" ? "O" : "X";
    const newEntry: LogEntry = { player: current, placed: idx + 1, vanished: vanished !== null ? vanished + 1 : null };

    setState((s) => ({
      board: nb,
      queues: { ...s.queues, [current]: q },
      current: nextPlayer,
      winner: null,
      winLine: [],
      log: [newEntry, ...s.log].slice(0, 6),
    }));
  };

  const rematch = (): void => setState(freshState());
  const resetAll = (): void => {
    setState(freshState());
    setScore({ X: 0, O: 0 });
  };

  const isAsym = limits.X !== limits.O;

  return (
    <div
      className="min-h-screen flex flex-col items-stretch justify-start px-4"
      style={{
        width: "100%",
        minHeight: "100vh",
        background: "radial-gradient(ellipse at 30% 20%, #1a1040 0%, #0d0d1a 60%, #000 100%)",
        fontFamily: "Georgia, serif",
      }}
    >
      <style>{`
        @keyframes vanishPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.3;transform:scale(0.7)} }
        @keyframes popIn { 0%{transform:scale(0.5);opacity:0} 60%{transform:scale(1.25)} 100%{transform:scale(1);opacity:1} }
        @keyframes warn { 0%,100%{opacity:1} 50%{opacity:0.3} }
      `}</style>

      {/* Nav */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
        <button
          onClick={onBack}
          style={{ color: "#7c3aed", background: "none", border: "none", cursor: "pointer", fontSize: 12, letterSpacing: "0.1em", opacity: 0.7 }}
        >
          ← Settings
        </button>
        <div style={{ textAlign: "center" }}>
          <h1 style={{ color: "#e2d9f3", fontSize: 22, fontWeight: 900, letterSpacing: -1, margin: 0 }}>VANISHING TTT</h1>
          {isAsym && (
            <span
              style={{
                fontSize: 10, padding: "2px 8px", borderRadius: 20,
                background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.4)", color: "#fcd34d",
              }}
            >
              Asymmetric Mode
            </span>
          )}
        </div>
        <div style={{ width: 70 }} />
      </div>

      {/* Player panels */}
      <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
        {(["X", "O"] as Player[]).map((p) => {
          const q = queues[p];
          const maxPieces = limits[p] - 1;
          const isActive = current === p && !winner;
          const aboutToVanish = q.length === maxPieces;
          return (
            <div
              key={p}
              style={{
                padding: "12px 20px", borderRadius: 18, textAlign: "center",
                background: isActive ? PLAYER_BG[p] : "rgba(255,255,255,0.03)",
                border: `1.5px solid ${isActive ? PLAYER_BORDER[p] : "rgba(255,255,255,0.05)"}`,
                transform: isActive ? "scale(1.05)" : "scale(0.96)",
                opacity: isActive ? 1 : 0.5,
                transition: "all 0.25s",
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", gap: 6, justifyContent: "center" }}>
                <span style={{ color: PLAYER_COLOR[p], fontWeight: 900, fontSize: 26 }}>{p}</span>
                <span style={{ color: "#374151", fontSize: 12 }}>×{score[p]}</span>
              </div>
              <div style={{ display: "flex", gap: 5, justifyContent: "center", marginTop: 8 }}>
                {Array.from({ length: maxPieces }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: 10, height: 10, borderRadius: "50%",
                      background: i < q.length ? PLAYER_COLOR[p] : "rgba(255,255,255,0.08)",
                      boxShadow: i < q.length ? `0 0 8px ${PLAYER_COLOR[p]}` : "none",
                      transition: "all 0.3s",
                    }}
                  />
                ))}
              </div>
              <p
                style={{
                  color: aboutToVanish && isActive ? "#f97316" : "#374151",
                  fontSize: 10, marginTop: 6,
                  animation: aboutToVanish && isActive ? "warn 1.2s infinite" : "none",
                }}
              >
                {aboutToVanish && isActive ? "⚠ next move vanishes!" : `vanish on move ${limits[p]}`}
              </p>
            </div>
          );
        })}
      </div>

      {/* Board */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(80px, 1fr))",
          gap: 10,
          width: "100%",
          marginBottom: 12,
        }}
      >
        {board.map((val, idx) => {
          const isWin = winLine.includes(idx);
          const isFading = fadingCell === idx;
          const isPop = popCell === idx;
          const color: string | null = val ? PLAYER_COLOR[val] : null;
          const isNextVanish =
            val !== null &&
            queues[val][0] === idx &&
            queues[val].length === limits[val] - 1;

          const rgbWin = val === "X" ? "103,232,249" : "251,113,133";

          return (
            <div
              key={idx}
              onClick={() => handleClick(idx)}
              style={{
                width: "100%",
                aspectRatio: "1 / 1",
                borderRadius: 18,
                display: "flex", alignItems: "center", justifyContent: "center",
                position: "relative",
                cursor: !val && !winner ? "pointer" : "default",
                background: isWin ? `rgba(${rgbWin},0.12)` : "rgba(255,255,255,0.04)",
                border: `1.5px solid ${isWin ? `rgba(${rgbWin},0.5)` : "rgba(255,255,255,0.07)"}`,
                boxShadow: isWin ? `0 0 24px rgba(${rgbWin},0.25)` : "none",
                transform: isWin ? "scale(1.05)" : "scale(1)",
                animation: isFading ? "vanishPulse 0.45s ease forwards" : "none",
                transition: "background 0.15s, border 0.15s, transform 0.2s",
              }}
              onMouseEnter={(e) => { if (!val && !winner) e.currentTarget.style.background = "rgba(255,255,255,0.09)"; }}
              onMouseLeave={(e) => { if (!val && !winner) e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
            >
              {val && color && (
                <span
                  style={{
                    color, fontWeight: 900, fontSize: 40,
                    textShadow: isWin ? `0 0 18px ${color}` : "none",
                    animation: isPop ? "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1) forwards" : "none",
                  }}
                >
                  {val}
                </span>
              )}
              {isNextVanish && !isWin && (
                <div
                  style={{
                    position: "absolute", top: 6, right: 6,
                    width: 8, height: 8, borderRadius: "50%",
                    background: "#f97316", boxShadow: "0 0 8px #f97316",
                    animation: "warn 1.2s infinite",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#374151", marginBottom: 12 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#f97316" }} />
        this piece vanishes on your next move
      </div>

      {/* Status */}
      <div style={{ height: 44, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
        {winner ? (
          <p
            style={{
              color: PLAYER_COLOR[winner], fontWeight: 900, fontSize: 28,
              textShadow: `0 0 24px ${PLAYER_COLOR[winner]}`,
              animation: "popIn 0.3s ease",
            }}
          >
            {winner} wins! 🎉
          </p>
        ) : (
          <p style={{ color: "#6b7280", fontSize: 13 }}>
            <span style={{ color: PLAYER_COLOR[current], fontWeight: 700 }}>{current}</span> — your turn
          </p>
        )}
      </div>

      {/* Move log */}
      {log.length > 0 && (
        <div
          style={{
            width: "100%", maxWidth: "100%", marginBottom: 16,
            padding: "10px 14px", borderRadius: 12,
            background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)",
          }}
        >
          {log.map((h, i) => (
            <p key={i} style={{ color: "#374151", fontSize: 11, lineHeight: 1.8, margin: 0 }}>
              <span style={{ color: PLAYER_COLOR[h.player] }}>{h.player}</span>
              {" "}placed on cell {h.placed}
              {h.vanished !== null && (
                <span style={{ color: "#f97316" }}> · cell {h.vanished} vanished</span>
              )}
            </p>
          ))}
        </div>
      )}

      {/* Buttons */}
      <div style={{ display: "flex", gap: 12 }}>
        <button
          onClick={rematch}
          style={{
            padding: "10px 24px", borderRadius: 50, fontWeight: 700, fontSize: 12,
            letterSpacing: "0.12em", textTransform: "uppercase",
            background: "linear-gradient(135deg, #7c3aed, #4f46e5)", color: "white",
            border: "none", cursor: "pointer", boxShadow: "0 4px 20px rgba(124,58,237,0.4)",
          }}
        >
          Rematch
        </button>
        <button
          onClick={resetAll}
          style={{
            padding: "10px 24px", borderRadius: 50, fontWeight: 700, fontSize: 12,
            letterSpacing: "0.12em", textTransform: "uppercase",
            background: "rgba(255,255,255,0.05)", color: "#9ca3af",
            border: "1px solid rgba(255,255,255,0.1)", cursor: "pointer",
          }}
        >
          Reset Score
        </button>
      </div>
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [limits, setLimits] = useState<PlayerLimits | null>(null);
  if (!limits) return <Settings onStart={setLimits} />;
  return <Game limits={limits} onBack={() => setLimits(null)} />;
}
import type {
  Player,
  TagLabel,
  TagStyle,
  Preset,
  DifficultyOption,
  OpponentOption,
} from "../types";

// ─── Board ────────────────────────────────────────────────────────────────────

export const WINNING_COMBOS: [number, number, number][] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

// ─── Player Styling ───────────────────────────────────────────────────────────

export const PLAYER_COLOR: Record<Player, string> = {
  X: "#67e8f9",
  O: "#fb7185",
};

export const PLAYER_BG: Record<Player, string> = {
  X: "rgba(34,211,238,0.08)",
  O: "rgba(251,113,133,0.08)",
};

export const PLAYER_BORDER: Record<Player, string> = {
  X: "rgba(34,211,238,0.4)",
  O: "rgba(251,113,133,0.4)",
};

// ─── Preset Tag Styling ───────────────────────────────────────────────────────

export const TAG_STYLE: Record<TagLabel, TagStyle> = {
  Balanced: { bg: "rgba(99,102,241,0.15)",  border: "rgba(99,102,241,0.5)",  color: "#a5b4fc" },
  Chaotic:  { bg: "rgba(239,68,68,0.15)",   border: "rgba(239,68,68,0.5)",   color: "#fca5a5" },
  Handicap: { bg: "rgba(245,158,11,0.15)",  border: "rgba(245,158,11,0.5)",  color: "#fcd34d" },
  Advanced: { bg: "rgba(16,185,129,0.15)",  border: "rgba(16,185,129,0.5)",  color: "#6ee7b7" },
};

// ─── Game Mode Presets ────────────────────────────────────────────────────────

export const PRESETS: Preset[] = [
  { id: "classic", label: "Classic Twist", desc: "Both players vanish after 4 moves",             limits: { X: 4, O: 4 }, tag: "Balanced" },
  { id: "tight",   label: "Tight",         desc: "Both players vanish after 3 moves — chaotic!",  limits: { X: 3, O: 3 }, tag: "Chaotic"  },
  { id: "asym",    label: "Asymmetric",    desc: "X gets 3 moves, O gets 4 — second player edge", limits: { X: 3, O: 4 }, tag: "Handicap" },
  { id: "custom",  label: "Custom",        desc: "Set each player's limit yourself",               limits: null,           tag: "Advanced" },
];

// ─── Difficulty Options ───────────────────────────────────────────────────────

export const DIFFICULTIES: DifficultyOption[] = [
  { id: "easy",   label: "Easy",   emoji: "😌", desc: "Spots wins & blocks, otherwise random" },
  { id: "medium", label: "Medium", emoji: "🤔", desc: "Reactive + plans 2 moves ahead"        },
  { id: "hard",   label: "Hard",   emoji: "😈", desc: "Full minimax, plays to win"             },
];

// ─── Opponent Options ─────────────────────────────────────────────────────────

export const OPPONENT_OPTIONS: OpponentOption[] = [
  { id: "friend",   icon: "👥", title: "Play vs Friend",   desc: "Two players on the same device — local hot seat", accent: "#67e8f9" },
  { id: "computer", icon: "🤖", title: "Play vs Computer", desc: "Challenge our minimax AI — it thinks ahead!",      accent: "#a78bfa" },
];
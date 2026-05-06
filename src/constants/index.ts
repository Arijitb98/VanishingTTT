import type {
  Player, TagLabel, TagStyle, Preset,
  DifficultyOption, OpponentOption, RuleTwists,
} from "../types";

// ─── Board (4×4) ──────────────────────────────────────────────────────────────

export const BOARD_SIZE = 4;
export const CELL_COUNT = BOARD_SIZE * BOARD_SIZE; // 16

/** All winning lines on a 4×4 board (4-in-a-row). */
export const WINNING_COMBOS: number[][] = (() => {
  const lines: number[][] = [];
  // Rows
  for (let r = 0; r < 4; r++) lines.push([r * 4, r * 4 + 1, r * 4 + 2, r * 4 + 3]);
  // Cols
  for (let c = 0; c < 4; c++) lines.push([c, c + 4, c + 8, c + 12]);
  // Diagonals
  lines.push([0, 5, 10, 15]);
  lines.push([3, 6, 9, 12]);
  return lines;
})();

// ─── Player Styling ───────────────────────────────────────────────────────────

export const PLAYER_COLOR: Record<Player, string> = { X: "#38bdf8", O: "#f472b6" };
export const PLAYER_BG: Record<Player, string> = { X: "rgba(56,189,248,0.1)", O: "rgba(244,114,182,0.1)" };
export const PLAYER_BORDER: Record<Player, string> = { X: "rgba(56,189,248,0.4)", O: "rgba(244,114,182,0.4)" };

// ─── Tag Styling ──────────────────────────────────────────────────────────────

export const TAG_STYLE: Record<TagLabel, TagStyle> = {
  Balanced: { bg: "rgba(99,102,241,0.15)", border: "rgba(99,102,241,0.45)", color: "#a5b4fc" },
  Chaotic:  { bg: "rgba(239,68,68,0.15)",  border: "rgba(239,68,68,0.45)",  color: "#fca5a5" },
  Handicap: { bg: "rgba(251,146,60,0.15)", border: "rgba(251,146,60,0.45)", color: "#fdba74" },
  Advanced: { bg: "rgba(52,211,153,0.15)", border: "rgba(52,211,153,0.45)", color: "#6ee7b7" },
};

// ─── Game Mode Presets ────────────────────────────────────────────────────────

export const PRESETS: Preset[] = [
  { id: "classic", label: "Classic", desc: "Both vanish after 5 moves", limits: { X: 5, O: 5 }, tag: "Balanced" },
  { id: "tight", label: "Tight", desc: "Both vanish after 4 moves — chaotic!", limits: { X: 4, O: 4 }, tag: "Chaotic" },
  { id: "asym", label: "Asymmetric", desc: "X gets 4, O gets 5 — second-player edge", limits: { X: 4, O: 5 }, tag: "Handicap" },
  { id: "custom", label: "Custom", desc: "Set each player's limit yourself", limits: null, tag: "Advanced" },
];

// ─── Difficulty ───────────────────────────────────────────────────────────────

export const DIFFICULTIES: DifficultyOption[] = [
  { id: "easy", label: "Easy", emoji: "😌", desc: "" },
  { id: "medium", label: "Medium", emoji: "🤔", desc: "" },
  { id: "hard", label: "Hard", emoji: "😈", desc: "" },
];

// ─── Opponent Options ─────────────────────────────────────────────────────────

export const OPPONENT_OPTIONS: OpponentOption[] = [
  { id: "friend", icon: "👥", title: "Play vs Friend", desc: "Two players, same device", accent: "#67e8f9" },
  { id: "computer", icon: "🤖", title: "Play vs Computer", desc: "Challenge our minimax AI", accent: "#a78bfa" },
];

// ─── Default Rule Twists ──────────────────────────────────────────────────────

export const DEFAULT_TWISTS: RuleTwists = {
  ghostTurn: false,
  powerMove: false,
  shrinkingBoard: false,
};
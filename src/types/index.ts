// ─── Domain Types ─────────────────────────────────────────────────────────────

export type Player = "X" | "O";
export type Cell = Player | null;

export type TagLabel = "Balanced" | "Chaotic" | "Handicap" | "Advanced";
export type Difficulty = "easy" | "medium" | "hard";
export type Screen = "opponent" | "settings" | "game";
export type OpponentMode = "friend" | "computer";

// ─── Game Config (passed from Settings → Game) ────────────────────────────────

export interface PlayerLimits {
  X: number;
  O: number;
}

export interface GameConfig {
  limits: PlayerLimits;
  diff: Difficulty;
  vsComputer: boolean;
}

// ─── Game State ───────────────────────────────────────────────────────────────

export interface LogEntry {
  player: Player;
  placed: number;
  vanished: number | null;
}

export interface GameState {
  board: Cell[];
  queues: Record<Player, number[]>;
  current: Player;
  winner: Player | null;
  winLine: number[];
  log: LogEntry[];
}

// ─── Data Shape Types ─────────────────────────────────────────────────────────

export interface TagStyle {
  bg: string;
  border: string;
  color: string;
}

export interface Preset {
  id: string;
  label: string;
  desc: string;
  limits: PlayerLimits | null;
  tag: TagLabel;
}

export interface DifficultyOption {
  id: Difficulty;
  label: string;
  emoji: string;
  desc: string;
}

export interface OpponentOption {
  id: OpponentMode;
  icon: string;
  title: string;
  desc: string;
  accent: string;
}

// ─── AI ───────────────────────────────────────────────────────────────────────

export interface WinResult {
  winner: Player;
  line: [number, number, number];
}
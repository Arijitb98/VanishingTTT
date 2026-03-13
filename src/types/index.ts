// ─── Primitives ───────────────────────────────────────────────────────────────

export type Player     = "X" | "O";
export type Cell       = Player | null;
export type TagLabel   = "Balanced" | "Chaotic" | "Handicap" | "Advanced";
export type Difficulty = "easy" | "medium" | "hard";
export type Screen     = "opponent" | "settings" | "game";
export type OpponentMode = "friend" | "computer";

// Minimum number of winning lines that must remain viable
export type MinWinLines = 1 | 2 | 3;

// ─── Rule Twists ──────────────────────────────────────────────────────────────

export interface RuleTwists {
  ghostTurn:      boolean;   // 20% chance turn doesn't switch after a move
  powerMove:      boolean;   // each player gets one free opponent-piece removal
  shrinkingBoard: boolean;   // every 6 moves a random empty cell gets blocked
}

// ─── Game Config (Settings → Game) ───────────────────────────────────────────

export interface PlayerLimits {
  X: number;
  O: number;
}

export interface GameConfig {
  limits:      PlayerLimits;
  diff:        Difficulty;
  vsComputer:  boolean;
  hiddenQueue: boolean;      // hide which piece will vanish next
  randomVanish: boolean;     // 30% chance a random piece vanishes instead of oldest
  twists:      RuleTwists;
  minWinLines: MinWinLines;  // minimum number of viable win lines to keep (shrinking board)
}

// ─── Game State ───────────────────────────────────────────────────────────────

export interface LogEntry {
  player:   Player;
  placed:   number;
  vanished: number | null;
  ghost:    boolean;          // was this a ghost-turn (same player moved again)?
  powered:  boolean;          // was this a power-move removal?
  blocked:  number | null;    // cell index that just got blocked (-1 = none)
}

export interface GameState {
  board:        Cell[];
  blockedCells: number[];     // permanently blocked cells (shrinking board)
  queues:       Record<Player, number[]>;
  current:      Player;
  winner:       Player | null;
  winLine:      number[];
  log:          LogEntry[];
  moveCount:    number;       // total moves made (drives shrinking board)
  powerUsed:    Record<Player, boolean>;  // has each player used their power move?
}

// ─── Data Shapes ──────────────────────────────────────────────────────────────

export interface TagStyle {
  bg:     string;
  border: string;
  color:  string;
}

export interface Preset {
  id:     string;
  label:  string;
  desc:   string;
  limits: PlayerLimits | null;
  tag:    TagLabel;
}

export interface DifficultyOption {
  id:    Difficulty;
  label: string;
  emoji: string;
  desc:  string;
}

export interface OpponentOption {
  id:     OpponentMode;
  icon:   string;
  title:  string;
  desc:   string;
  accent: string;
}

// ─── AI ───────────────────────────────────────────────────────────────────────

export interface WinResult {
  winner: Player;
  line:   number[];
}
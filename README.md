# Vanishing Tic-Tac-Toe

A 4×4 Tic-Tac-Toe variant where pieces don't stay forever. Every player has a **move limit** — once you've placed that many pieces, the oldest one vanishes from the board each time you place a new one. The board stays in flux, past moves can disappear, and nothing is safe until someone lines up four in a row.

Built with React + TypeScript + Vite.

---

## How the Game Works

The board is a 4×4 grid (16 cells). The goal is to get **four of your pieces in a row** — horizontally, vertically, or diagonally.

Each player has a **move limit** (default: 5). Your pieces are tracked in a queue. Once your queue fills up to the limit:

- Every new piece you place causes your **oldest piece to vanish** from the board.
- This means at most `limit − 1` of your pieces can be on the board at once (e.g., with a limit of 5, you can have at most 4 pieces showing).

Winning is only possible if you complete a four-in-a-row **before** your winning piece vanishes. You need to plan ahead — a position you think is winning might collapse the moment you play your next move.

---

## Game Modes (Presets)

| Preset         | X limit | O limit | Tag      | Description                                          |
| -------------- | ------- | ------- | -------- | ---------------------------------------------------- |
| **Classic**    | 5       | 5       | Balanced | Standard game — both players vanish after 5 moves    |
| **Tight**      | 4       | 4       | Chaotic  | Shorter queue, pieces vanish faster, chaos ensues    |
| **Asymmetric** | 4       | 5       | Handicap | X has a tighter limit, giving O a second-player edge |
| **Custom**     | 3–7     | 3–7     | Advanced | Set each player's limit independently with a slider  |

---

## Opponent Modes

- **vs Friend** — two players on the same device, taking turns.
- **vs Computer** — play against a minimax AI at one of three difficulty levels.

---

## AI Difficulty

### Easy

Picks a random legal move. However, 75% of the time, if there is an **immediate win available** or an opponent **win that needs to be blocked**, it will take that move. The other 25% of the time it misses even obvious plays, so it can be beaten with basic tactics.

### Medium

Always takes an **immediate win or block** when one exists (no misses). If no critical move is present, it has a **25% chance to play randomly** (to stay beatable) and a **75% chance to run a depth-3 minimax search** to find the best available move.

### Hard

No random play. Always runs a **depth-5 minimax search** to pick the best move. At this depth the AI plans five moves ahead and is very difficult to beat without deliberate strategy.

---

## The Minimax AI

The AI uses the **minimax algorithm with alpha-beta pruning**. Here is how it works:

- The AI simulates all possible moves from the current position, recursively, up to a depth limit.
- At each level it alternates between **maximising** (AI's perspective) and **minimising** (opponent's perspective) the score.
- A win for the AI scores `+20 − depth`, so **faster wins score higher**. A loss scores `depth − 20`, so **faster losses score lower**. This means the AI prefers to win quickly and delay losses.
- **Alpha-beta pruning** cuts off branches that cannot influence the final decision, making the search substantially faster.
- For the vanish mechanic, the AI always looks ahead using the **deterministic oldest-piece vanish** rule (even if random vanish is enabled). This gives reliable lookahead — random vanish makes exact future states unpredictable, so the AI plans against the most probable outcome.

**Power Move AI logic** (when Power Move is enabled):

Before making a regular move, the AI checks whether to use its one-time power move to remove a human piece:

- **All difficulties** check for immediate 3-in-a-row threats. If the human has multiple simultaneous threats that cannot all be blocked by placing a piece, the AI considers using the power move.
- **Hard** also proactively scans for situations where removing a human piece would immediately open a winning line for itself.
- **Medium** uses power defensively 50% of the time when multiple threats exist. **Easy** uses it only 20% of the time.

---

## Settings Reference

### AI Difficulty

_(vs Computer only)_ — Easy, Medium, or Hard. See AI section above.

### Game Mode / Preset

Selects a named preset (Classic, Tight, Asymmetric) or Custom. Determines the move limit for each player — how many moves before the oldest piece vanishes.

### Custom Limits

When Custom preset is selected, sliders let you set X's and O's limits independently from 3 to 7 moves.

---

### Advanced Options

#### Chaos Modifiers

| Option            | What it does                                                                                                                                                         |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Random Vanish** | 30% of the time, instead of the _oldest_ piece vanishing, a _random_ piece from your queue vanishes. Plans based on queue order become unreliable.                   |
| **Hidden Queue**  | The indicator showing which piece is next to vanish is hidden. You can see how many pieces you have on the board, but not which one will disappear — you plan blind. |

#### Rule Twists

| Option              | What it does                                                                                                                                                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Ghost Turn**      | After every move there is a 10% chance the same player gets to move again immediately (a "ghost turn"). The player whose ghost turn it is gets a second placement without switching sides.                                   |
| **Power Move**      | Each player gets a single one-time-use action: click your own Power Move button, then click any opponent piece on the board to remove it permanently. The AI also has access to this and uses it strategically.              |
| **Shrinking Board** | Every 6 total moves, a random empty cell becomes permanently blocked (shown with a dimmed ✕). No piece can ever be placed there again. The cell selected is chosen safely — it will never block all remaining winning lines. |

#### Min Win Lines _(Shrinking Board only)_

When Shrinking Board is active, this controls how conservative the blocking is. Options: 1, 2, or 3.

- **1 line** — The board keeps shrinking until only a single winning path remains.
- **2 lines** — At least two viable winning lines are always preserved.
- **3 lines** — More cautious; blocking stops earlier, leaving more possible win paths.

If the number of viable winning lines drops below the configured minimum (which can happen due to pieces already on the board), the game ends in a **draw**.

---

## UI and Visual Details

- **Player panels** show each player's current pieces as glowing dots. When a piece is about to vanish on the next move, the panel shows a flashing "⚠ next move vanishes!" warning.
- **Fading animation** — when a piece vanishes, it fades out with a pulse effect rather than disappearing instantly.
- **Pop animation** — newly placed pieces pop in with a brief scale animation.
- **Block flash** — when a cell gets blocked by the Shrinking Board, it flashes red before settling to its blocked state.
- **Win highlight** — winning cells glow and scale up.
- **AI thinking indicator** — while the AI is computing its move, a thinking bar animates and the AI's panel shows a thinking emoji.
- **Move log** — a scrollable log at the bottom of the board records the last 8 moves, noting placements, vanished pieces, ghost turns, power moves, and blocked cells.
- **Score tracking** — wins are tracked across rematches. "Rematch" resets the board but keeps the score; "Change Settings" resets everything.

---

## Tech Stack

- **React 18** with hooks (`useState`, `useEffect`, `useRef`)
- **TypeScript** — fully typed game state, moves, and AI
- **Vite** — dev server and build tool
- All game logic is pure functions in `src/utils/gameLogic.ts`; AI lives in `src/ai/minimax.ts`; UI state is managed in the `useGameState` hook

---

## Running Locally

```bash
npm install
npm run dev
```

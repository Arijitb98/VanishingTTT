import { useGameState } from "../../hooks/useGameState";
import { PlayerPanel }   from "../game/PlayerPanel";
import { GameBoard }     from "../game/GameBoard";
import { GameStatus }    from "../game/GameStatus";
import { AiThinkingBar } from "../game/AiThinkingBar";
import { MoveLog }       from "../game/MoveLog";
import { rootStyle, backBtnStyle, primaryBtnStyle } from "../../constants/styles";
import type { Player, PlayerLimits, Difficulty } from "../../types";

interface GameScreenProps {
  limits: PlayerLimits;
  vsComputer: boolean;
  diff: Difficulty;
  onBack: () => void;
}

const KEYFRAMES = `
  @keyframes vanishPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.3;transform:scale(0.7)} }
  @keyframes popIn       { 0%{transform:scale(0.5);opacity:0} 60%{transform:scale(1.25)} 100%{transform:scale(1);opacity:1} }
  @keyframes warn        { 0%,100%{opacity:1} 50%{opacity:0.3} }
  @keyframes pulse       { 0%,100%{opacity:1} 50%{opacity:0.5} }
  @keyframes thinking    { 0%{transform:translateX(0)} 25%{transform:translateX(4px)} 75%{transform:translateX(-4px)} 100%{transform:translateX(0)} }
`;

/**
 * Main game screen. Composes all game sub-components and wires them
 * to the useGameState hook.
 */
export function GameScreen({ limits, vsComputer, diff, onBack }: GameScreenProps) {
  const {
    board, queues, current, winner, winLine, log,
    score, fadingCell, popCell, aiThinking, isPlayerTurn,
    handleClick, rematch, resetAll,
  } = useGameState(limits, vsComputer, diff);

  return (
    <div style={rootStyle}>
      <style>{KEYFRAMES}</style>

      {/* Nav */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <button onClick={onBack} style={backBtnStyle}>← Settings</button>
        <div style={{ textAlign: "center" }}>
          <h1 style={{ color: "#e2d9f3", fontSize: 20, fontWeight: 900, letterSpacing: -1, margin: 0 }}>
            VANISHING TTT
          </h1>
          {vsComputer && (
            <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.4)", color: "#a5b4fc" }}>
              {diff.toUpperCase()} AI
            </span>
          )}
        </div>
        <div style={{ width: 70 }} />
      </div>

      {/* Player panels */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        {(["X", "O"] as Player[]).map((p) => (
          <PlayerPanel
            key={p}
            player={p}
            queue={queues[p]}
            limit={limits[p]}
            score={score[p]}
            isActive={current === p && !winner}
            isAI={vsComputer && p === "O"}
            aiThinking={aiThinking}
            vsComputer={vsComputer}
          />
        ))}
      </div>

      <AiThinkingBar visible={aiThinking} />

      <GameBoard
        board={board}
        queues={queues}
        limits={limits}
        winLine={winLine}
        fadingCell={fadingCell}
        popCell={popCell}
        isPlayerTurn={isPlayerTurn}
        aiThinking={aiThinking}
        winner={winner}
        onCellClick={handleClick}
      />

      {/* Vanish legend */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#374151", marginBottom: 12 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#f97316" }} />
        this piece vanishes on your next move
      </div>

      <GameStatus
        winner={winner}
        current={current}
        aiThinking={aiThinking}
        vsComputer={vsComputer}
      />

      <MoveLog log={log} vsComputer={vsComputer} />

      {/* Action buttons */}
      <div style={{ display: "flex", gap: 12 }}>
        <button onClick={rematch} style={primaryBtnStyle}>Rematch</button>
        <button
          onClick={resetAll}
          style={{ padding: "10px 24px", borderRadius: 50, fontWeight: 700, fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", background: "rgba(255,255,255,0.05)", color: "#9ca3af", border: "1px solid rgba(255,255,255,0.1)", cursor: "pointer" }}
        >
          Reset Score
        </button>
      </div>
    </div>
  );
}
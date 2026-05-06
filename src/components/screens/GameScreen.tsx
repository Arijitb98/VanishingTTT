import { useGameState } from "../../hooks/useGameState";
import { PlayerPanel } from "../game/PlayerPanel";
import { GameBoard } from "../game/GameBoard";
import { GameStatus } from "../game/GameStatus";
import { AiThinkingBar } from "../game/AiThinkingBar";
import { MoveLog } from "../game/MoveLog";
import { rootStyle, backBtnStyle, primaryBtnStyle } from "../../constants/styles";
import { PLAYER_COLOR } from "../../constants";
import type { Player, GameConfig } from "../../types";

interface GameScreenProps {
  config: GameConfig;
  onBack: () => void;
}

const KEYFRAMES = `
  @keyframes vanishPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.3;transform:scale(0.7)} }
  @keyframes popIn       { 0%{transform:scale(0.5);opacity:0} 60%{transform:scale(1.25)} 100%{transform:scale(1);opacity:1} }
  @keyframes warn        { 0%,100%{opacity:1} 50%{opacity:0.3} }
  @keyframes pulse       { 0%,100%{opacity:1} 50%{opacity:0.5} }
  @keyframes thinking    { 0%{transform:translateX(0)} 25%{transform:translateX(4px)} 75%{transform:translateX(-4px)} 100%{transform:translateX(0)} }
  @keyframes blockFlash  { 0%{background:rgba(239,68,68,0.4)} 100%{background:rgba(255,255,255,0.01)} }
`;

export function GameScreen({ config, onBack }: GameScreenProps) {
  const { limits, vsComputer, diff, hiddenQueue, twists } = config;

  const {
    board, blockedCells, queues, current, winner, winLine, log,
    score, fadingCell, popCell, newBlockCell, aiThinking,
    isPlayerTurn, powerUsed, powerModeActive, isDraw,
    togglePowerMode, handleClick, rematch, resetAll,
  } = useGameState(config);

  // Detect ghost turn from last log entry
  const ghostJustFired = log.length > 0 && log[0].ghost && log[0].player === current;

  // Active twist badges
  const activeTwists: string[] = [];
  if (twists.ghostTurn) activeTwists.push("👻 Ghost");
  if (twists.powerMove) activeTwists.push("⚡ Power");
  if (twists.shrinkingBoard) activeTwists.push("🔒 Shrink");
  if (config.hiddenQueue) activeTwists.push("👁 Hidden");
  if (config.randomVanish) activeTwists.push("🎲 Random");

  return (
    <div style={rootStyle}>
      <style>{KEYFRAMES}</style>

      {/* Nav */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <button onClick={onBack} style={backBtnStyle}>← Settings</button>
        <div style={{ flex: 1, textAlign: "center" }}>
          <h1 style={{ color: "#f1f5f9", fontSize: 17, fontWeight: 800, letterSpacing: -0.5, margin: 0 }}>
            VANISHING TTT
          </h1>
          {/* Active twist badges */}
          <div style={{ display: "flex", gap: 4, justifyContent: "center", marginTop: 4, flexWrap: "wrap" }}>
            {vsComputer && (
              <span style={{
                fontSize: 9, padding: "2px 8px", borderRadius: 20,
                background: "rgba(99,102,241,0.18)", border: "1px solid rgba(99,102,241,0.4)", color: "#a5b4fc", fontWeight: 700
              }}>
                {diff.toUpperCase()} AI
              </span>
            )}
            {activeTwists.map((t) => (
              <span key={t} style={{
                fontSize: 9, padding: "2px 8px", borderRadius: 20,
                background: "rgba(251,146,60,0.15)", border: "1px solid rgba(251,146,60,0.35)", color: "#fdba74", fontWeight: 700
              }}>
                {t}
              </span>
            ))}
          </div>
        </div>
        {/* Score */}
        <div style={{ textAlign: "right", fontSize: 12 }}>
          <span style={{ color: PLAYER_COLOR["X"], fontWeight: 700 }}>{score.X}</span>
          <span style={{ color: "#475569" }}> – </span>
          <span style={{ color: PLAYER_COLOR["O"], fontWeight: 700 }}>{score.O}</span>
        </div>
      </div>

      {/* Player panels */}
      <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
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
            hiddenQueue={hiddenQueue}
            hasPower={twists.powerMove}
            powerUsed={powerUsed[p]}
            powerModeActive={powerModeActive && current === p}
            onPowerClick={togglePowerMode}
          />
        ))}
      </div>

      <AiThinkingBar visible={aiThinking} />

      <GameBoard
        board={board}
        blockedCells={blockedCells}
        queues={queues}
        limits={limits}
        winLine={winLine}
        fadingCell={fadingCell}
        popCell={popCell}
        newBlockCell={newBlockCell}
        isPlayerTurn={isPlayerTurn}
        aiThinking={aiThinking}
        winner={winner}
        powerModeActive={powerModeActive}
        hiddenQueue={hiddenQueue}
        current={current}
        onCellClick={handleClick}
      />

      {/* Legend row */}
      <div style={{ display: "flex", gap: 12, alignItems: "center", fontSize: 10, color: "#64748b", marginBottom: 8, flexWrap: "wrap" }}>
        {!hiddenQueue && (
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#f97316" }} />
            vanishes next
          </span>
        )}
        {twists.shrinkingBoard && (
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ color: "rgba(239,68,68,0.6)", fontSize: 10 }}>✕</span>
            blocked cell
          </span>
        )}
        {twists.powerMove && (
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span>⚡</span> one-time piece removal
          </span>
        )}
      </div>

      <GameStatus
        winner={winner}
        current={current}
        aiThinking={aiThinking}
        vsComputer={vsComputer}
        powerModeActive={powerModeActive}
        ghostJustFired={ghostJustFired}
        isDraw={isDraw}
      />

      <MoveLog log={log} vsComputer={vsComputer} />

      {/* Buttons */}
      <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
        <button onClick={rematch} style={primaryBtnStyle}>Rematch</button>
        <button onClick={resetAll} style={{
          padding: "12px 20px", borderRadius: 12, fontWeight: 700, fontSize: 11,
          letterSpacing: "0.08em", textTransform: "uppercase",
          background: "rgba(255,255,255,0.04)", color: "#94a3b8",
          border: "1px solid rgba(255,255,255,0.09)", cursor: "pointer",
        }}>
          Reset Score
        </button>
      </div>
    </div>
  );
}
interface AiThinkingBarProps { visible: boolean; }

/**
 * Pulsing dots shown while the AI is computing its move.
 */
export function AiThinkingBar({ visible }: AiThinkingBarProps) {
  if (!visible) return null;

  return (
    <div style={{
      marginBottom: 8, padding: "7px 12px", borderRadius: 10,
      background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.3)",
      display: "flex", alignItems: "center", gap: 8,
    }}>
      <div style={{ display: "flex", gap: 4 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{
            width: 6, height: 6, borderRadius: "50%",
            background: "#818cf8",
            animation: `pulse 1.2s ${i * 0.2}s infinite`,
          }} />
        ))}
      </div>
      <span style={{ color: "#a5b4fc", fontSize: 12, fontWeight: 600 }}>AI is thinking...</span>
    </div>
  );
}
interface AiThinkingBarProps {
  visible: boolean;
}

/**
 * Pulsing dots shown while the AI is computing its move.
 */
export function AiThinkingBar({ visible }: AiThinkingBarProps) {
  if (!visible) return null;

  return (
    <div
      style={{
        marginBottom: 10,
        padding: "8px 14px",
        borderRadius: 10,
        background: "rgba(167,139,250,0.1)",
        border: "1px solid rgba(167,139,250,0.3)",
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}
    >
      <div style={{ display: "flex", gap: 4 }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#a78bfa",
              animation: `pulse 1.2s ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>
      <span style={{ color: "#a78bfa", fontSize: 12 }}>AI is thinking...</span>
    </div>
  );
}
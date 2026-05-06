import type { CSSProperties } from "react";

export const rootStyle: CSSProperties = {
  width: "100%",
  maxWidth: 480,
  minHeight: "100vh",
  background: "linear-gradient(160deg, #0d1117 0%, #131720 60%, #0d1117 100%)",
  fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
  display: "flex",
  flexDirection: "column",
  alignItems: "stretch",
  justifyContent: "flex-start",
  padding: "20px 16px 32px",
  boxSizing: "border-box",
  margin: "0 auto",
};

export const titleStyle: CSSProperties = {
  color: "#f1f5f9",
  fontSize: 38,
  fontWeight: 800,
  letterSpacing: -1,
  margin: 0,
  textShadow: "0 0 40px rgba(99,102,241,0.5)",
};

export const subtitleStyle: CSSProperties = {
  color: "#6366f1",
  fontSize: 11,
  letterSpacing: "0.35em",
  textTransform: "uppercase",
  marginTop: 4,
  fontWeight: 600,
};

export const labelStyle: CSSProperties = {
  color: "#64748b",
  fontSize: 10,
  letterSpacing: "0.18em",
  textTransform: "uppercase",
  fontWeight: 700,
  marginBottom: 10,
};

export const backBtnStyle: CSSProperties = {
  color: "#94a3b8",
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 8,
  cursor: "pointer",
  fontSize: 12,
  padding: "6px 12px",
  fontWeight: 600,
  flexShrink: 0,
};

export const primaryBtnStyle: CSSProperties = {
  flex: 1,
  padding: "14px 24px",
  borderRadius: 12,
  fontWeight: 700,
  fontSize: 13,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  background: "linear-gradient(135deg, #6366f1, #4f46e5)",
  color: "white",
  border: "none",
  cursor: "pointer",
  boxShadow: "0 4px 20px rgba(99,102,241,0.35)",
  transition: "transform 0.15s, box-shadow 0.15s",
};
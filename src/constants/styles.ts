import type { CSSProperties } from "react";

export const rootStyle: CSSProperties = {
  width: "100%",
  minHeight: "100vh",
  background: "radial-gradient(ellipse at 30% 20%, #1a1040 0%, #0d0d1a 60%, #000 100%)",
  fontFamily: "Georgia, serif",
  display: "flex",
  flexDirection: "column",
  alignItems: "stretch",
  justifyContent: "flex-start",
  padding: "24px 16px",
  boxSizing: "border-box",
};

export const titleStyle: CSSProperties = {
  color: "#e2d9f3",
  fontSize: 40,
  fontWeight: 900,
  letterSpacing: -2,
  margin: 0,
  textShadow: "0 0 40px #7c3aed88",
};

export const subtitleStyle: CSSProperties = {
  color: "#7c5cbf",
  fontSize: 11,
  letterSpacing: "0.4em",
  textTransform: "uppercase",
  marginTop: 4,
};

export const labelStyle: CSSProperties = {
  color: "#4b5563",
  fontSize: 11,
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  marginBottom: 10,
};

export const backBtnStyle: CSSProperties = {
  color: "#7c3aed",
  background: "none",
  border: "none",
  cursor: "pointer",
  fontSize: 12,
  letterSpacing: "0.1em",
  opacity: 0.7,
  flexShrink: 0,
};

export const primaryBtnStyle: CSSProperties = {
  flex: 1,
  padding: "14px 24px",
  borderRadius: 50,
  fontWeight: 900,
  fontSize: 13,
  letterSpacing: "0.15em",
  textTransform: "uppercase",
  background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
  color: "white",
  border: "none",
  cursor: "pointer",
  boxShadow: "0 4px 30px rgba(124,58,237,0.5)",
  transition: "transform 0.15s",
};
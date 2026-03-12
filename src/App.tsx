import { useState } from "react";
import { OpponentSelect } from "./components/screens/OpponentSelect";
import { Settings } from "./components/screens/Settings";
import { GameScreen } from "./components/screens/GameScreen";
import type { Screen, OpponentMode, GameConfig } from "./types";

export default function App() {
  const [screen, setScreen] = useState<Screen>("opponent");
  const [vsComputer, setVsComputer] = useState<boolean>(false);
  const [config, setConfig] = useState<GameConfig | null>(null);

  if (screen === "opponent") {
    return (
      <OpponentSelect
        onSelect={(mode: OpponentMode) => {
          setVsComputer(mode === "computer");
          setScreen("settings");
        }}
      />
    );
  }

  if (screen === "settings") {
    return (
      <Settings
        vsComputer={vsComputer}
        onStart={(cfg: GameConfig) => { setConfig(cfg); setScreen("game"); }}
        onBack={() => setScreen("opponent")}
      />
    );
  }

  if (!config) return null;

  return (
    <GameScreen
      config={config}
      onBack={() => setScreen("settings")}
    />
  );
}
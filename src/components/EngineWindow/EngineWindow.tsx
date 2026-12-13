import { EngineCard } from "./EngineCard";
import "./EngineWindow.css";

/** The playing engines, black on top to match the board. */
export function EnginesPanel() {
  return (
    <div className="panel enginesPanel cardGrid">
      <EngineCard color="black" />
      <EngineCard color="white" />
    </div>
  );
}

/** @deprecated use EnginesPanel */
export const EngineWindow = EnginesPanel;

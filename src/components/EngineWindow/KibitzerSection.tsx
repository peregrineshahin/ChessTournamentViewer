import { Button } from "@douyinfe/semi-ui";
import { LuSettings, LuUsers } from "react-icons/lu";
import { EngineCard } from "./EngineCard";
import { usePopup } from "../../context/PopupContext";
import { useActiveKibitzers } from "../../hooks/useActiveKibitzers";
import "./EngineWindow.css";

/**
 * The Kibitzers panel. Every kibitzer gets the same card as the playing
 * engines (eval, PV board + line, stats), laid out by the same grid, so the
 * panel is filled whatever its shape and nothing hides behind tabs.
 */
export function KibitzersPanel() {
  const activeKibitzers = useActiveKibitzers();
  const setPopupState = usePopup((state) => state.setPopupState);

  if (activeKibitzers.length === 0) {
    return (
      <div className="panel kibitzersPanel empty">
        <div className="kibitzerEmpty">
          <LuUsers className="kibitzerEmptyIcon" />
          <div className="kibitzerEmptyText">
            <strong>No kibitzers running</strong>
            <span>Run Stockfish in your browser alongside the game.</span>
          </div>
          <Button onClick={() => setPopupState("settings")}>
            <LuSettings /> Enable
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="panel kibitzersPanel cardGrid">
      {activeKibitzers.map((color) => (
        <EngineCard key={color} color={color} />
      ))}
    </div>
  );
}

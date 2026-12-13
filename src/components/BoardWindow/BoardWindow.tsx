import { memo } from "react";
import { useLiveBoard } from "../../hooks/BoardHook";
import { EngineMinimal } from "../EngineWindow/EngineMinimal";
import { GameResultOverlay } from "./GameResultOverlay";
import { LiveMoveList } from "./LiveMoveList";
import { useMediaQuery } from "react-responsive";

export const BoardWindow = memo(() => {
  const { Board } = useLiveBoard({ animated: true, id: "main-board" });

  const isMobile = useMediaQuery({ maxWidth: 775 });

  return (
    <div className="boardWindow">
      {isMobile && <EngineMinimal color="black" className="borderRadiusTop" />}
      <div className="boardWrapper">
        {Board}

        <GameResultOverlay />
      </div>

      <LiveMoveList />
      {isMobile && (
        <EngineMinimal color="white" className="borderRadiusBottom" />
      )}
    </div>
  );
});

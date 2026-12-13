import { useLiveInfo } from "@/context/LiveInfoContext";
import { getLiveInfosForMove } from "@/LiveInfo";
import type { BoardHandle } from "./Board";

// The live board can be closed, moved between panels or remounted by the
// layout system, while the websocket and kibitzer logic live at app level.
// They talk through this module instead of a component-owned ref.
let mainBoardHandle: BoardHandle | null = null;

export function updateMainBoard(bypassRateLimit: boolean = false) {
  if (!mainBoardHandle) return;
  const { game, currentMoveNumber, liveEngineData } = useLiveInfo.getState();

  mainBoardHandle.updateBoard(
    game,
    currentMoveNumber,
    getLiveInfosForMove(
      liveEngineData,
      currentMoveNumber,
      game.turnAt(currentMoveNumber)
    ),
    bypassRateLimit
  );
}

export function setMainBoardHandle(handle: BoardHandle | null) {
  mainBoardHandle = handle;
  // Chessground is created in an effect after the ref attaches, so paint the
  // current position on the next tick.
  if (handle) setTimeout(() => updateMainBoard(true), 0);
}

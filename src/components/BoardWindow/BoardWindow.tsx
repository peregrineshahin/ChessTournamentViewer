import { memo, useEffect, useRef, type RefObject } from "react";
import type {
  DockviewApi,
  DockviewGroupPanel,
  DockviewPanelApi,
} from "dockview-react";
import { useLiveBoard } from "../../hooks/BoardHook";
import { EngineMinimal } from "../EngineWindow/EngineMinimal";
import { GameResultOverlay } from "./GameResultOverlay";
import { LiveMoveList } from "./LiveMoveList";
import "./GamePanel.css";

type GamePanelProps = {
  /**
   * `fit` (default) fills its panel: the board is the largest square that
   * fits. `inline` flows with the page (phones): full-width board.
   */
  variant?: "fit" | "inline";
  /** set when the panel lives in the dockable workspace */
  panelApi?: DockviewPanelApi;
  containerApi?: DockviewApi;
};

/**
 * Width the board column may claim: the workspace minus the minimum widths
 * of the other columns (and the gaps between columns), so the board never
 * pushes a neighbouring column off screen.
 */
function roomForBoardColumn(workspace: DockviewApi, board: DockviewGroupPanel) {
  const own = board.element.getBoundingClientRect();
  const otherColumns = new Map<number, number>(); // left edge -> min width
  for (const group of workspace.groups) {
    const box = group.element.getBoundingClientRect();
    const sameColumn = box.left < own.right && box.right > own.left;
    if (group === board || sameColumn || !box.width) continue;
    const column = Math.round(box.left);
    otherColumns.set(
      column,
      Math.max(otherColumns.get(column) ?? 0, group.minimumWidth)
    );
  }
  let room = workspace.width;
  for (const minimumWidth of otherColumns.values()) {
    room -= minimumWidth + GROUP_GAP;
  }
  return room;
}

const GROUP_GAP = 8; // matches the dockview theme gap (Workspace.tsx)

/**
 * Like lichess and chess.com, the board's size decides how wide its column
 * is, and the neighbouring columns take what is left. GamePanel.css sizes an
 * invisible probe to "board at full height + move list"; its width becomes
 * the board group's minimum width, so dragging can never make the column so
 * narrow that the board shrinks and leaves empty space around it. When the
 * window is too small for that, the board yields instead of the neighbours.
 */
function useBoardColumnMinWidth(
  probeRef: RefObject<HTMLDivElement | null>,
  panelApi?: DockviewPanelApi,
  containerApi?: DockviewApi
) {
  useEffect(() => {
    const probe = probeRef.current;
    if (!probe || !panelApi || !containerApi) return;

    let current = 0;
    const update = () => {
      const wanted = Math.ceil(probe.getBoundingClientRect().width);
      const room = roomForBoardColumn(containerApi, panelApi.group);
      const minimumWidth = Math.max(0, Math.min(wanted, Math.floor(room)));
      if (!wanted || minimumWidth === current) return;
      current = minimumWidth;
      panelApi.group.api.setConstraints({ minimumWidth });
    };

    const observer = new ResizeObserver(update);
    observer.observe(probe);
    const layoutChange = containerApi.onDidLayoutChange(update);
    return () => {
      observer.disconnect();
      layoutChange.dispose();
    };
  }, [probeRef, panelApi, containerApi]);
}

/** Player bars, board and move list. All sizing is done in GamePanel.css. */
export const GamePanel = memo(
  ({ variant = "fit", panelApi, containerApi }: GamePanelProps) => {
    const { Board } = useLiveBoard({ animated: true, id: "main-board" });
    const probeRef = useRef<HTMLDivElement>(null);
    useBoardColumnMinWidth(probeRef, panelApi, containerApi);

    return (
      <div className={`panel gamePanel ${variant}`}>
        {variant === "fit" && (
          <div ref={probeRef} className="boardColumnProbe" aria-hidden />
        )}
        <div className="gameLayout">
          <EngineMinimal color="black" className="playerBar top" />
          <div className="boardWrapper">
            {Board}
            <GameResultOverlay />
          </div>
          <EngineMinimal color="white" className="playerBar bottom" />
          <LiveMoveList />
        </div>
      </div>
    );
  }
);

/** @deprecated kept for older imports; the board is now the "game" panel */
export const BoardWindow = GamePanel;

import { Chessground } from "@lichess-org/chessground";
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import type { Api } from "@lichess-org/chessground/api";
import type { Config } from "@lichess-org/chessground/config";
import type { DrawShape } from "@lichess-org/chessground/draw";
import type { LiveEngineDataEntry } from "../../LiveInfo";
import { Chess960, type Square } from "../../chess.js/chess";
import type { CCCLiveInfo } from "../../types";
import "./Board.css";
import { useSettings } from "@/context/KibitzerSettings";

const BOARD_THROTTLE_MS = 50;

// After the position changes, arrows wait until the viewer stays on it (a
// little longer than chessground's 200ms piece animation): stepping through
// moves shows no arrows instead of flashing the arrows of each move passed.
const ARROW_DELAY_MS = 250;

const UCI_MOVE = /^[a-h][1-8][a-h][1-8]/;
const bareSan = (san: string) => san.replace(/[+#?!]+$/, "");

type Position = {
  ply: number;
  /** The game's moves in SAN, asked for only when a line needs checking */
  playedSan: () => string[];
  legalSan: Set<string>;
};

/**
 * The move an engine line suggests in the position at `ply`. The line starts
 * in the position the engine searched (`info.ply`), so the moves played since
 * are skipped, as long as the line predicted them. Searching the line for the
 * first legal move instead picked up the engine's own move once played, when
 * the other side had one written the same (O-O, cxd5), and drew it as an arrow
 * for the side not to move.
 */
function suggestedMove(
  liveInfo: CCCLiveInfo | undefined,
  { ply, playedSan, legalSan }: Position
) {
  if (!liveInfo) return undefined;
  const { info } = liveInfo;

  const offset = ply - info.ply;
  if (offset < 0) return undefined;

  const pv = info.pv.split(" ");
  const pvSan = info.pvSan?.split(" ") ?? [];
  const played = offset > 0 ? playedSan() : [];
  for (let i = 0; i < offset; i++) {
    const san = played[info.ply + i];
    if (!pvSan[i] || !san || bareSan(pvSan[i]) !== bareSan(san))
      return undefined;
  }

  const move = pv[offset];
  const san = pvSan[offset];
  if (!move || !UCI_MOVE.test(move) || !san || !legalSan.has(bareSan(san)))
    return undefined;
  return move;
}

export type BoardHandle = {
  updateBoard: (
    game: Chess960,
    currentMoveNumber: number,
    liveInfos?: LiveEngineDataEntry,
    bypassRateLimit?: boolean
  ) => void;
};

export type BoardProps = { id?: string; animated: boolean };

export const Board = forwardRef<BoardHandle, BoardProps>((props, ref) => {
  const boardElementRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<Api>(null);
  const lastBoardUpdateRef = useRef(new Date().getTime());

  const shownFenRef = useRef<string>(null);
  const arrowTimerRef = useRef<ReturnType<typeof setTimeout>>(null);
  const pendingArrowsRef = useRef<DrawShape[]>([]);
  const playedSanRef = useRef<{ game: Chess960; key: string; san: string[] }>(
    null
  );

  useEffect(() => () => clearTimeout(arrowTimerRef.current ?? undefined), []);

  useEffect(() => {
    if (boardRef.current || !boardElementRef.current) return;
    boardRef.current = Chessground(boardElementRef.current, {
      orientation: "white",
      movable: { free: false, color: undefined, dests: undefined },
      selectable: { enabled: false },
      animation: { enabled: props.animated },
    });
  }, [props.animated]);

  useImperativeHandle(
    ref,
    () => ({
      updateBoard(game, currentMoveNumber, liveInfos, bypassRateLimit) {
        if (!boardRef.current) return;

        const currentTime = new Date().getTime();
        if (
          !bypassRateLimit &&
          currentTime - lastBoardUpdateRef.current <= BOARD_THROTTLE_MS
        )
          return;

        const fen = game.fenAt(currentMoveNumber);
        const lastMove = game.moveAt(currentMoveNumber);

        const arrows: DrawShape[] = [];
        if (liveInfos) {
          const position: Position = {
            ply: currentMoveNumber === -1 ? game.length() : currentMoveNumber,
            playedSan: () => {
              // history() replays the whole game: keep it until the game changes
              const key = `${game.length()} ${game.fen()}`;
              const cached = playedSanRef.current;
              if (cached?.game === game && cached.key === key)
                return cached.san;
              const san = game.history();
              playedSanRef.current = { game, key, san };
              return san;
            },
            legalSan: new Set(new Chess960(fen).moves().map(bareSan)),
          };
          const arrow = (move: string, brush: string): DrawShape => ({
            orig: move.slice(0, 2) as Square,
            dest: move.slice(2, 4) as Square,
            brush,
          });

          const moveWhite = suggestedMove(liveInfos.white.liveInfo, position);
          const moveBlack = suggestedMove(liveInfos.black.liveInfo, position);
          if (moveWhite)
            arrows.push(
              arrow(moveWhite, moveWhite === moveBlack ? "agree" : "white")
            );
          if (moveBlack && moveBlack !== moveWhite)
            arrows.push(arrow(moveBlack, "black"));

          for (const color of ["green", "red", "blue"] as const) {
            const move = suggestedMove(liveInfos[color].liveInfo, position);
            if (move) arrows.push(arrow(move, color));
          }
        }

        const config: Config = {
          drawable: {
            // @ts-expect-error custom brush colors
            brushes: {
              white: { key: "white", color: "#fff", opacity: 1, lineWidth: 10 },
              black: { key: "black", color: "#000", opacity: 1, lineWidth: 10 },
              agree: {
                key: "agree",
                color: "#c548c5",
                opacity: 1,
                lineWidth: 10,
              },
              red: {
                key: "red",
                color: "#ff1f1f",
                opacity: 0.75,
                lineWidth: 4,
              },
              blue: {
                key: "blue",
                color: "#0D47A1",
                opacity: 0.75,
                lineWidth: 4,
              },
              green: {
                key: "green",
                color: "#17a01d",
                opacity: 0.75,
                lineWidth: 7,
              },
            },
            enabled: false,
            eraseOnMovablePieceClick: false,
          },
          fen,
          ...(lastMove
            ? { lastMove: [lastMove.from, lastMove.to] }
            : { lastMove: [] }),
        };

        const moved = fen !== shownFenRef.current;
        shownFenRef.current = fen;

        // A new position clears the arrows and draws them once the viewer
        // stays; engine updates while waiting only refresh what will be drawn.
        const waiting = moved || arrowTimerRef.current !== null;
        if (waiting) pendingArrowsRef.current = arrows;
        if (moved) {
          clearTimeout(arrowTimerRef.current ?? undefined);
          arrowTimerRef.current = setTimeout(() => {
            arrowTimerRef.current = null;
            requestAnimationFrame(() =>
              boardRef.current?.setAutoShapes(pendingArrowsRef.current)
            );
          }, ARROW_DELAY_MS);
        }

        requestAnimationFrame(() => {
          boardRef.current?.set(config);
          // Arrows are set apart from the position: chessground leaves shapes
          // passed to set() undrawn until the piece animation ends, so the
          // arrows of an earlier move stayed up while stepping through moves.
          if (moved) boardRef.current?.setAutoShapes([]);
          else if (!waiting) boardRef.current?.setAutoShapes(arrows);
        });
        lastBoardUpdateRef.current = new Date().getTime();
      },
    }),
    []
  );

  const noCoordinates = !useSettings().showCoordinates;
  return (
    <div
      ref={boardElementRef}
      id={props.id}
      className={`board ${noCoordinates ? "noCoordinates" : ""}`}
    />
  );
});

import { useEffect, useRef, useState } from "react";
import { Chess, Chess960 } from "../chess.js/chess";
import {
  Board as BoardComponent,
  type BoardHandle,
  type BoardProps,
} from "../components/BoardWindow/Board";
import {
  setMainBoardHandle,
  updateMainBoard,
} from "../components/BoardWindow/mainBoard";

export function useLiveBoard({ animated, id }: BoardProps) {
  return {
    Board: (
      <BoardComponent id={id} ref={setMainBoardHandle} animated={animated} />
    ),
    updateBoard: updateMainBoard,
  };
}

export function useKibitzerBoard({ animated, id }: BoardProps) {
  const [boardHandle, setBoardHandle] = useState<BoardHandle | null>(null);
  const game = useRef(new Chess960());

  const [currentMoveNumber, setCurrentMoveNumber] = useState(-1);
  const [currentFen, setCurrentFen] = useState(new Chess().fen());

  useEffect(() => {
    setTimeout(() => {
      boardHandle?.updateBoard(
        game.current,
        currentMoveNumber,
        undefined,
        true
      );
    }, 10);
  }, [currentMoveNumber, currentFen, boardHandle]);

  return {
    Board: <BoardComponent id={id} ref={setBoardHandle} animated={animated} />,
    game,
    currentMoveNumber,
    setCurrentMoveNumber,
    currentFen,
    setCurrentFen,
  };
}

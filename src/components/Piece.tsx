type PieceProps = { type: string; color: "w" | "b" };

const ROLES: Record<string, string> = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};
const COLORS: Record<string, string> = { w: "white", b: "black" };

// Chessground's piece sprites are keyed on a <piece> element, which React
// does not know about. Render it as static markup from whitelisted values.
export default function Piece({ type, color }: PieceProps) {
  const role = ROLES[type];
  const side = COLORS[color];
  if (!role || !side) return null;

  return (
    <div
      className="cg-wrap"
      dangerouslySetInnerHTML={{
        __html: `<piece class="${role} ${side}" style="position:absolute;inset:0;width:100%;height:100%;background-size:contain;background-repeat:no-repeat"></piece>`,
      }}
    />
  );
}

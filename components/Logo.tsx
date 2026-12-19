import type { CSSProperties } from "react";

// kelas, urutan, x, y, lebar, warna footer
const PIXELS: [string, number, number, number, number, string][] = [
  ["p", 0, 0, 0, 16, "#56d364"],
  ["p", 1, 18, 0, 16, "#2ea043"],
  ["p", 2, 36, 0, 16, "#7ee787"],
  ["p", 3, 54, 0, 16, "#196c2e"],
  ["p", 4, 72, 0, 16, "#3fb950"],
  ["p", 5, 0, 18, 16, "#3fb950"],
  ["p", 6, 0, 36, 16, "#7ee787"],
  ["p", 7, 0, 54, 16, "#2ea043"],
  ["p", 8, 18, 54, 16, "#56d364"],
  ["p", 9, 36, 54, 16, "#3fb950"],
  ["p", 10, 54, 54, 16, "#196c2e"],
  ["p", 11, 0, 72, 16, "#56d364"],
  ["p", 12, 0, 90, 16, "#196c2e"],
  ["p", 13, 0, 108, 16, "#7ee787"],
  ["p", 14, 18, 108, 16, "#3fb950"],
  ["p", 15, 36, 108, 16, "#56d364"],
  ["p", 16, 54, 108, 16, "#2ea043"],
  ["p", 17, 72, 108, 16, "#7ee787"],
  ["c", 20, 98, 108, 26, "#56d364"],
];

export default function Logo({ color = false }: { color?: boolean }) {
  return (
    <svg className="lg" viewBox="0 0 124 124" fill={color ? undefined : "currentColor"} aria-hidden="true">
      {PIXELS.map(([c, i, x, y, w, f]) => (
        <rect key={i} className={c} style={{ "--i": i } as CSSProperties} x={x} y={y} width={w} height={16} rx={2} fill={color ? f : undefined} />
      ))}
    </svg>
  );
}

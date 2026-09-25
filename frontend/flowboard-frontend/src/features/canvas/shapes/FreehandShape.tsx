import { getStroke } from "perfect-freehand";
import type { FreehandPoint } from "@/features/diagrams/editor/types/editor.types";

function getSvgPathFromStroke(stroke: number[][]) {
  if (stroke.length === 0) return "";

  const [first, ...rest] = stroke;
  return `M ${first[0]} ${first[1]} Q ${rest.map((point, index) => `${(point[0] + (index === 0 ? first[0] : rest[index - 1][0])) / 2} ${(point[1] + (index === 0 ? first[1] : rest[index - 1][1])) / 2}`).join(" ")} Z`;
}

export function FreehandShape({ points, color, size }: { points: FreehandPoint[]; color: string; size: number }) {
  const stroke = getStroke(
    points.map((point) => [point.x, point.y, point.pressure ?? 0.5]),
    { size, thinning: 0.5, smoothing: 0.55, streamline: 0.5, simulatePressure: false },
  );
  const path = getSvgPathFromStroke(stroke);

  return <svg width="100%" height="100%" className="pointer-events-none block overflow-visible"><path d={path} fill={color} /></svg>;
}

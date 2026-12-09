import { useRef, useState } from "react";
import type { Node, ReactFlowInstance } from "@xyflow/react";
import type { FreehandPoint } from "../types/editor.types";
import type { EditorTool } from "../types/editor.types";

type FreehandNodeData = {
  label: string;
  shapeType: "freehand";
  bg: "transparent";
  border: "transparent";
  text: string;
  points: FreehandPoint[];
  strokeColor: string;
  strokeWidth: number;
};

interface FreehandDrawingLayerProps {
  tool: Extract<EditorTool, "draw" | "erase"> | null;
  flow: ReactFlowInstance | null;
  color: string;
  size: number;
  onComplete: (node: Node<FreehandNodeData, "shape">) => void;
  nodes: Array<Pick<Node, "id" | "position" | "width" | "height" | "style" | "data">>;
  onErase: (nodeID: string) => void;
}

export function FreehandDrawingLayer({ tool, flow, color, size, onComplete, nodes, onErase }: FreehandDrawingLayerProps) {
  const flowPoints = useRef<FreehandPoint[]>([]);
  const [preview, setPreview] = useState<{ x: number; y: number }[]>([]);
  const pointerID = useRef<number | null>(null);

  if (!tool) return null;

  const appendPoint = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!flow) return;
    const canvasPoint = flow.screenToFlowPosition({ x: event.clientX, y: event.clientY });
    const pressure = event.pressure > 0 ? event.pressure : 0.5;
    const previous = flowPoints.current[flowPoints.current.length - 1];
    if (flowPoints.current.length >= 2200 || (previous && Math.hypot(canvasPoint.x - previous.x, canvasPoint.y - previous.y) < 0.5)) return;
    flowPoints.current.push({ x: canvasPoint.x, y: canvasPoint.y, pressure });
    const bounds = event.currentTarget.getBoundingClientRect();
    setPreview((current) => [...current, { x: event.clientX - bounds.left, y: event.clientY - bounds.top }]);
  };

  const finishStroke = () => {
    const points = flowPoints.current;
    pointerID.current = null;
    flowPoints.current = [];
    setPreview([]);
    if (points.length < 2) return;

    const padding = size * 2;
    const minX = Math.min(...points.map((point) => point.x)) - padding;
    const minY = Math.min(...points.map((point) => point.y)) - padding;
    const maxX = Math.max(...points.map((point) => point.x)) + padding;
    const maxY = Math.max(...points.map((point) => point.y)) + padding;
    const localPoints = points.map((point) => ({ ...point, x: point.x - minX, y: point.y - minY }));

    onComplete({
      id: `freehand_${crypto.randomUUID()}`,
      type: "shape",
      position: { x: minX, y: minY },
      width: Math.max(1, maxX - minX),
      height: Math.max(1, maxY - minY),
      style: { width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) },
      data: { label: "", shapeType: "freehand", bg: "transparent", border: "transparent", text: color, points: localPoints, strokeColor: color, strokeWidth: size },
    });
  };

  const eraseAtPoint = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!flow) return;
    const point = flow.screenToFlowPosition({ x: event.clientX, y: event.clientY });
    const stroke = [...nodes].reverse().find((node) => {
      const data = node.data as { shapeType?: string };
      const styleWidth = Number(node.style?.width);
      const styleHeight = Number(node.style?.height);
      const width = Number.isFinite(styleWidth) ? styleWidth : (node.width ?? 0);
      const height = Number.isFinite(styleHeight) ? styleHeight : (node.height ?? 0);
      return data.shapeType === "freehand" && point.x >= node.position.x && point.x <= node.position.x + width && point.y >= node.position.y && point.y <= node.position.y + height;
    });
    if (stroke) onErase(stroke.id);
  };

  return <div aria-label={tool === "draw" ? "Freehand drawing canvas" : "Ink eraser canvas"} className={`absolute inset-0 z-20 touch-none ${tool === "draw" ? "cursor-crosshair" : "cursor-cell"}`} onPointerDown={(event) => { if (tool === "erase") { eraseAtPoint(event); return; } if (!flow || pointerID.current !== null || event.button !== 0) return; pointerID.current = event.pointerId; event.currentTarget.setPointerCapture(event.pointerId); appendPoint(event); }} onPointerMove={(event) => { if (tool === "draw" && event.pointerId === pointerID.current) appendPoint(event); }} onPointerUp={(event) => { if (tool === "draw" && event.pointerId === pointerID.current) finishStroke(); }} onPointerCancel={(event) => { if (event.pointerId !== pointerID.current) return; pointerID.current = null; flowPoints.current = []; setPreview([]); }}>
    {preview.length > 1 && <svg className="pointer-events-none h-full w-full overflow-visible"><polyline points={preview.map((point) => `${point.x},${point.y}`).join(" ")} fill="none" stroke={color} strokeWidth={size} strokeLinecap="round" strokeLinejoin="round" /></svg>}
  </div>;
}

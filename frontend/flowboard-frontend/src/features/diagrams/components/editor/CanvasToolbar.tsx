import { Button } from "antd-mobile";
import { Eraser, MousePointer2, Palette, PenLine, Trash2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { EditorTool } from "@/features/diagrams/editor/types/editor.types";

type Props = { activeTool: EditorTool; onSelectTool: () => void; onDraw: () => void; onErase: () => void; onBackground: () => void; onDelete: () => void; };
export function CanvasToolbar({ activeTool, onSelectTool, onDraw, onErase, onBackground, onDelete }: Props) {
  return <div className="flow-drawing-tools" role="toolbar" aria-label="Drawing tools">
    <Tool label="Draw" icon={PenLine} active={activeTool === "draw"} onClick={onDraw}/>
    <Tool label="Select" icon={MousePointer2} active={activeTool === "select"} onClick={onSelectTool}/>
    <Tool label="Erase ink" icon={Eraser} active={activeTool === "erase"} onClick={onErase}/>
    <Tool label="Canvas" icon={Palette} onClick={onBackground}/>
    {activeTool === "select" && <Tool label="Delete" icon={Trash2} onClick={onDelete}/>}
  </div>;
}
function Tool({ label, icon: Icon, active, onClick }: { label: string; icon: LucideIcon; active?: boolean; onClick: () => void }) {
  return <Button size="small" fill={active ? "solid" : "none"} color={active ? "primary" : "default"} aria-pressed={active} onClick={onClick}>
    <span className="flow-tool-label"><Icon size={17}/><span>{label}</span></span>
  </Button>;
}

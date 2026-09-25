import { Eraser, MousePointer2, Palette, PenLine, Shapes, Trash2 } from "lucide-react";
import type { EditorTool } from "@/features/diagrams/editor/types/editor.types";
import { Button } from "@/components/ui/button";

interface CanvasToolbarProps {
  shapeBorderColor: string;
  lineColor: string;
  activeTool: EditorTool;
  onSelectTool: () => void;
  onShapes: () => void;
  onDraw: () => void;
  onErase: () => void;
  onBackground: () => void;
  onShapeBorderColorChange: (value: string) => void;
  onLineColorChange: (value: string) => void;
  onDelete: () => void;
}

export function CanvasToolbar({ shapeBorderColor, lineColor, activeTool, onSelectTool, onShapes, onDraw, onErase, onBackground, onShapeBorderColorChange, onLineColorChange, onDelete }: CanvasToolbarProps) {
  return (
    <div className="absolute left-1/2 top-20 z-40 flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-xl border border-white/10 bg-[#171a23]/95 p-1.5 shadow-xl shadow-black/30 backdrop-blur-xl">
      <ToolButton label="Select" icon={MousePointer2} active={activeTool === "select"} onClick={onSelectTool} />
      <ToolButton label="Shapes" icon={Shapes} onClick={onShapes} />
      <ToolButton label="Draw" icon={PenLine} active={activeTool === "draw"} onClick={onDraw} />
      <ToolButton label="Erase" icon={Eraser} active={activeTool === "erase"} onClick={onErase} />
      <div className="h-6 w-px shrink-0 bg-white/10" />
      <Button size="sm" variant="ghost" onClick={onBackground} className="shrink-0 text-slate-200 hover:bg-white/[0.06] hover:text-white">
        <Palette className="h-4 w-4 sm:mr-1.5" /><span className="hidden sm:inline">Canvas</span>
      </Button>
      <ColorControl label="Border" value={shapeBorderColor} onChange={onShapeBorderColorChange} />
      <ColorControl label="Line" value={lineColor} onChange={onLineColorChange} />
      <div className="h-6 w-px shrink-0 bg-white/10" />
      <Button size="icon" variant="ghost" onClick={onDelete} title="Delete selected" className="h-8 w-8 shrink-0 text-red-300 hover:bg-red-500/10 hover:text-red-200"><Trash2 className="h-4 w-4" /></Button>
    </div>
  );
}

function ToolButton({ label, icon: Icon, active, onClick }: { label: string; icon: typeof PenLine; active?: boolean; onClick: () => void }) {
  return <Button size="sm" variant="ghost" onClick={onClick} className={`shrink-0 ${active ? "bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/20 hover:text-indigo-200" : "text-slate-300 hover:bg-white/[0.06] hover:text-white"}`}><Icon className="h-4 w-4 sm:mr-1.5" /><span className="hidden sm:inline">{label}</span></Button>;
}

function ColorControl({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-1.5 text-xs text-slate-400 hover:bg-white/[0.04]"><span className="hidden sm:inline">{label}</span><input type="color" value={value} onChange={(event) => onChange(event.target.value)} title={`${label} color`} className="h-5 w-5 cursor-pointer rounded border border-white/15 bg-transparent" /></label>;
}

import { Minus, Plus, ScanSearch } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ZoomControls({ zoom, onZoomOut, onZoomIn, onFit }: { zoom: number; onZoomOut: () => void; onZoomIn: () => void; onFit: () => void }) {
  return <div className="flow-zoom-tools" role="toolbar" aria-label="Zoom controls">
    <Button variant="ghost" size="icon" onClick={onZoomOut} title="Zoom out" aria-label="Zoom out" className="text-slate-300 hover:bg-white/[0.06] hover:text-white"><Minus className="h-4 w-4" /></Button>
    <div className="flow-zoom-value">{zoom}%</div>
    <Button variant="ghost" size="icon" onClick={onZoomIn} title="Zoom in" aria-label="Zoom in" className="text-slate-300 hover:bg-white/[0.06] hover:text-white"><Plus className="h-4 w-4" /></Button>
    <Button variant="ghost" size="sm" onClick={onFit} title="Fit diagram" aria-label="Fit diagram" className="gap-1 border-l border-white/10 px-2 text-slate-300 hover:bg-white/[0.06] hover:text-white"><ScanSearch className="h-4 w-4" /><span className="flow-fit-label">Fit</span></Button>
  </div>;
}

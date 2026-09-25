import { Minus, Plus, ScanSearch } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ZoomControls({ zoom, onZoomOut, onZoomIn, onFit }: { zoom: number; onZoomOut: () => void; onZoomIn: () => void; onFit: () => void }) {
  return <div className="absolute bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center overflow-hidden rounded-xl border border-white/10 bg-[#171a23]/95 shadow-xl shadow-black/30 backdrop-blur-xl">
    <Button variant="ghost" size="icon" onClick={onZoomOut} title="Zoom out" className="text-slate-300 hover:bg-white/[0.06] hover:text-white"><Minus className="h-4 w-4" /></Button>
    <div className="min-w-14 border-x border-white/10 px-2 py-2 text-center text-xs font-semibold text-white">{zoom}%</div>
    <Button variant="ghost" size="icon" onClick={onZoomIn} title="Zoom in" className="text-slate-300 hover:bg-white/[0.06] hover:text-white"><Plus className="h-4 w-4" /></Button>
    <Button variant="ghost" size="sm" onClick={onFit} title="Fit diagram" className="gap-1 border-l border-white/10 px-2 text-slate-300 hover:bg-white/[0.06] hover:text-white"><ScanSearch className="h-4 w-4" /><span className="hidden sm:inline">Fit</span></Button>
  </div>;
}

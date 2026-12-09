import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DiagramVersionsPanel } from "../DiagramVersionsPanel";

export function VersionsDrawer({ diagramID, onClose }: { diagramID: number; onClose: () => void }) {
  return <aside className="flow-editor-overlay absolute bottom-3 right-3 top-20 z-[60] w-[min(380px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-white/10 bg-[#171a23]/95 shadow-2xl shadow-black/40 backdrop-blur-xl sm:bottom-4 sm:right-4" onClick={(event) => event.stopPropagation()}>
    <div className="flex items-center justify-between border-b border-white/10 px-4 py-3"><div><h2 className="text-sm font-semibold text-white">Version history</h2><p className="text-xs text-slate-400">Restore a previous canvas state</p></div><Button size="icon" variant="ghost" onClick={onClose} className="h-8 w-8 text-slate-400 hover:bg-white/[0.06] hover:text-white"><X className="h-4 w-4" /></Button></div><div className="h-[calc(100%-65px)] overflow-y-auto p-3"><DiagramVersionsPanel diagramID={diagramID} /></div>
  </aside>;
}

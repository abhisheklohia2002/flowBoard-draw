import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BackgroundPanelProps {
  canvasBgColor: string;
  gridColor: string;
  onCanvasBgColorChange: (value: string) => void;
  onGridColorChange: (value: string) => void;
  onReset: () => void;
  onClose: () => void;
}

export function BackgroundPanel({ canvasBgColor, gridColor, onCanvasBgColorChange, onGridColorChange, onReset, onClose }: BackgroundPanelProps) {
  return <section className="flow-editor-overlay absolute right-3 top-20 z-[60] w-[min(320px,calc(100vw-24px))] rounded-2xl border border-white/10 bg-[#171a23]/95 p-4 shadow-2xl shadow-black/40 backdrop-blur-xl sm:right-4" onClick={(event) => event.stopPropagation()}>
    <div className="mb-4 flex items-start justify-between"><div><h2 className="text-sm font-semibold text-white">Canvas background</h2><p className="mt-1 text-xs text-slate-400">Set the canvas and grid colors.</p></div><Button size="icon" variant="ghost" onClick={onClose} className="h-8 w-8 text-slate-400 hover:bg-white/[0.06] hover:text-white"><X className="h-4 w-4" /></Button></div>
    <div className="space-y-4"><ColorSetting label="Canvas color" value={canvasBgColor} onChange={onCanvasBgColorChange} /><ColorSetting label="Grid color" value={gridColor} onChange={onGridColorChange} /><div className="flex justify-between pt-1"><Button size="sm" variant="outline" onClick={onReset} className="border-white/10 bg-white/[0.03] text-slate-200 hover:bg-white/[0.07]">Reset</Button><Button size="sm" onClick={onClose} className="bg-indigo-500 text-white hover:bg-indigo-400">Done</Button></div></div>
  </section>;
}

function ColorSetting({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <div><label className="mb-2 block text-xs font-medium text-slate-300">{label}</label><div className="flex gap-3"><input type="color" value={value} onChange={(event) => onChange(event.target.value)} className="h-10 w-11 cursor-pointer rounded-lg border border-white/10 bg-transparent" /><input value={value} onChange={(event) => onChange(event.target.value)} className="h-10 min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0b0d12] px-3 text-sm text-white outline-none focus:border-indigo-400" /></div></div>;
}

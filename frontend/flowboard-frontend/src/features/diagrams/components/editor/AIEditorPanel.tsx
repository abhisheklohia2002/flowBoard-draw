import { Lock, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AIEditorPanelProps {
  prompt: string;
  tokenCount: number;
  isLoading: boolean;
  onPromptChange: (value: string) => void;
  onClose: () => void;
  onGenerate: () => void;
}

export function AIEditorPanel({ prompt, tokenCount, isLoading, onPromptChange, onClose, onGenerate }: AIEditorPanelProps) {
  return <section className="absolute right-3 top-20 z-[60] w-[min(400px,calc(100vw-24px))] rounded-2xl border border-violet-400/20 bg-[#171a23]/95 p-4 shadow-2xl shadow-black/40 backdrop-blur-xl sm:right-4" onClick={(event) => event.stopPropagation()}>
    <div className="mb-4 flex items-start justify-between gap-3"><div><div className="flex items-center gap-2 text-sm font-semibold text-white"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300"><Sparkles className="h-4 w-4" /></span>Generate with AI</div><p className="mt-1 text-xs text-slate-400">{tokenCount} generations remaining</p></div><Button size="icon" variant="ghost" onClick={onClose} className="h-8 w-8 text-slate-400 hover:bg-white/[0.06] hover:text-white"><X className="h-4 w-4" /></Button></div>
    <textarea value={prompt} onChange={(event) => onPromptChange(event.target.value)} rows={5} placeholder="Describe the architecture you want to create..." className="w-full resize-none rounded-xl border border-white/10 bg-[#0b0d12] p-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-violet-400/70" />
    <div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={onClose} className="text-slate-300 hover:bg-white/[0.06] hover:text-white">Cancel</Button><Button variant="outline" disabled={isLoading || tokenCount <= 0 || prompt === ""} onClick={onGenerate} className="border-violet-400/30 bg-violet-500/15 text-violet-100 hover:bg-violet-500/25">{tokenCount === 0 && <Lock className="mr-1.5 h-3.5 w-3.5" />}{isLoading ? "Generating..." : "Generate"}</Button></div>
  </section>;
}

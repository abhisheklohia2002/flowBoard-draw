import { useState } from "react";
import { Button as MobileButton, Popup } from "antd-mobile";
import {
  Bot,
  Clock,
  Expand,
  Minimize,
  Save,
  Share2,
  Workflow,
  ArrowLeft,
  Ellipsis,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface EditorHeaderProps {
  title: string;
  nodesCount: number;
  edgesCount: number;
  isDirty: boolean;
  isConnected: boolean;
  isSaving: boolean;
  isFullscreen: boolean;
  onBack: () => void;
  onAI: () => void;
  onVersions: () => void;
  onShare: () => void;
  onFullscreen: () => void;
  onSave: () => void;
}

export function EditorHeader({
  title, nodesCount, edgesCount, isDirty, isConnected, isSaving, isFullscreen,
  onBack, onAI, onVersions, onShare, onFullscreen, onSave,
}: EditorHeaderProps) {
  const [showTools, setShowTools] = useState(false);
  const run = (action: () => void) => { setShowTools(false); action(); };
  return (
    <>
    <header className="flow-editor-mobile-header">
      <div className="flow-mobile-heading-row">
        <MobileButton className="flow-mobile-icon" aria-label="Back to diagrams" onClick={onBack}><ArrowLeft size={23}/></MobileButton>
        <div className="min-w-0">
          <h1 title={title}>{title}</h1>
          <p>{isDirty ? "Unsaved changes" : "Saved"} · {isConnected ? "Live" : "Offline"}</p>
        </div>
        <MobileButton className="flow-mobile-icon" aria-label="More board actions" aria-expanded={showTools} onClick={() => setShowTools(value => !value)}><Ellipsis size={24}/></MobileButton>
      </div>
      <div className="flow-mobile-action-row">
        <MobileButton aria-label="AI" onClick={onAI}><span><Bot size={20}/> AI diagram</span></MobileButton>
        <MobileButton color="primary" className="flow-mobile-save" aria-label={isSaving ? "Saving" : "Save board"} disabled={!isDirty || isSaving} onClick={onSave}><span><Save size={19}/> {isSaving ? "Saving…" : "Save"}</span></MobileButton>
      </div>
      {showTools && <Popup visible onMaskClick={() => setShowTools(false)} position="bottom" bodyClassName="flow-ai-sheet">
        <section className="flow-mobile-more" aria-label="Board actions">
          <h2>Board actions</h2>
          <MobileButton onClick={() => run(onVersions)}><span><Clock size={19}/> Versions</span></MobileButton>
          <MobileButton onClick={() => run(onShare)}><span><Share2 size={19}/> Share</span></MobileButton>
          <MobileButton onClick={() => run(onFullscreen)}><span>{isFullscreen ? <Minimize size={19}/> : <Expand size={19}/>} {isFullscreen ? "Exit fullscreen" : "Fullscreen"}</span></MobileButton>
          <MobileButton fill="none" onClick={() => setShowTools(false)}>Close</MobileButton>
        </section>
      </Popup>}
    </header>
    <header className="flow-editor-desktop-header absolute inset-x-0 top-0 z-50 flex min-h-16 items-center justify-between gap-3 border-b border-white/10 bg-[#11141b]/95 px-3 py-2 shadow-xl shadow-black/20 backdrop-blur-xl sm:px-4">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <Button size="icon" variant="ghost" onClick={onBack} title="Back to diagrams" className="shrink-0 text-slate-300 hover:bg-white/[0.06] hover:text-white">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="hidden h-9 w-9 shrink-0 items-center justify-center sm:flex rounded-xl bg-indigo-500/15 text-indigo-300">
          <Workflow className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-white">{title}</h1>
          <p className="hidden text-xs text-slate-400 sm:block">
            {nodesCount} nodes · {edgesCount} edges · {isDirty ? "Unsaved changes" : "Saved"}
          </p>
        </div>
        <div className="hidden shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-300 md:flex">
          <span className={`h-2 w-2 rounded-full ${isConnected ? "bg-emerald-400" : "bg-red-400"}`} />
          {isConnected ? "Live" : "Offline"}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
        <HeaderAction label="AI" icon={Bot} onClick={onAI} accent="text-violet-300" />
        <HeaderAction label="Versions" icon={Clock} onClick={onVersions} />
        <HeaderAction label="Share" icon={Share2} onClick={onShare} />
        <HeaderAction label={isFullscreen ? "Exit fullscreen" : "Fullscreen"} icon={isFullscreen ? Minimize : Expand} onClick={onFullscreen} />
        <Button size="sm" onClick={onSave} disabled={!isDirty || isSaving} aria-label={isSaving ? "Saving" : "Save board"} className="bg-indigo-500 px-2 text-white hover:bg-indigo-400 sm:px-3">
          <Save className="h-4 w-4 sm:mr-1.5" />
          <span className="hidden sm:inline">{isSaving ? "Saving..." : "Save"}</span>
        </Button>
      </div>
    </header>
    </>
  );
}

function HeaderAction({ label, icon: Icon, onClick, accent = "" }: { label: string; icon: typeof Bot; onClick: () => void; accent?: string }) {
  return (
    <Button size="sm" variant="ghost" onClick={onClick} title={label} aria-label={label} className={`h-9 px-2 text-slate-300 hover:bg-white/[0.06] hover:text-white sm:px-2.5 ${accent}`}>
      <Icon className="h-4 w-4 sm:mr-1.5" />
      <span className={label === "AI" ? "inline" : "hidden lg:inline"}>{label}</span>
    </Button>
  );
}

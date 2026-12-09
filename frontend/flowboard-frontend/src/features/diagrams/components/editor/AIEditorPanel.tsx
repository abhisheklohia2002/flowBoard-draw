import { Button, Popup, TextArea } from "antd-mobile";
import { Sparkles, X } from "lucide-react";
import type { DraftDiagram } from "../../editor/types/ai-diagram";

type Props = {
  prompt: string; tokenCount: number; isLoading: boolean; error: string; draft: DraftDiagram | null;
  onPromptChange: (value: string) => void; onClose: () => void; onGenerate: () => void; onInsert: () => void;
};

export function AIEditorPanel({ prompt, tokenCount, isLoading, error, draft, onPromptChange, onClose, onGenerate, onInsert }: Props) {
  return <Popup visible onMaskClick={onClose} position="bottom" bodyClassName="flow-ai-sheet">
    <section aria-labelledby="ai-panel-title" className="flow-ai-content">
      <div className="flex items-start justify-between gap-3">
        <div><p className="flow-eyebrow"><Sparkles size={14}/> AI WORKSPACE</p>
        <h2 id="ai-panel-title">Diagram from a prompt</h2>
        <p className="flow-muted">{tokenCount} generations left · Existing canvas stays intact</p></div>
        <button type="button" className="flow-sheet-close" aria-label="Close AI panel" onClick={onClose}><X size={21}/></button>
      </div>
      <label htmlFor="flow-ai-prompt" className="mt-5 block font-medium">What are you designing?</label>
      <TextArea id="flow-ai-prompt" className="flow-ai-input" rows={4} maxLength={2000} value={prompt} onChange={onPromptChange} disabled={isLoading}
        placeholder="Example: A library with books, borrowers, and loans. Each loan belongs to one borrower." />
      {!draft && !prompt && <button type="button" className="flow-example" onClick={() => onPromptChange("Design an ER diagram for a bookstore with customers, orders, books, and order items.")}>Try a bookstore example</button>}
      {error && <p role="alert" className="flow-ai-error">{error}</p>}
      {draft && <div className="flow-ai-preview" role="status">
        <strong>{draft.title}</strong>
        <p>{draft.entities.length} entities · {draft.relationships.length} relationships</p>
        <p className="flow-muted">{draft.entities.slice(0, 6).map(e => e.name).join(" · ")}{draft.entities.length > 6 ? " …" : ""}</p>
      </div>}
      <div className="flow-ai-actions">
        <Button fill={draft ? "outline" : "solid"} color="primary" loading={isLoading} disabled={!prompt.trim() || tokenCount <= 0} onClick={onGenerate}>{draft ? "Regenerate" : "Generate preview"}</Button>
        {draft && <Button color="primary" disabled={isLoading} onClick={onInsert}>Add to canvas</Button>}
      </div>
    </section>
  </Popup>;
}

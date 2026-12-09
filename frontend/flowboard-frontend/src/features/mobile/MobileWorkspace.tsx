import { Button, DotLoading, Input, Popup, TextArea } from "antd-mobile";
import { ArrowLeft, ChevronRight, FilePlus2, Folder, FolderOpen, Plus, UserRound, Users, Workflow, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useSharedWithMe } from "@/features/diagrams/hooks/useDiagrams";
import { useLogout } from "@/features/auth/hooks/useAuth";
import { useAppStore } from "@/store/appStore";

type Entry = { id: number; name: string; detail: string; href: string };
type Create = {
 label: string; name: string; setName: (value: string) => void;
 description?: string; setDescription?: (value: string) => void;
 submission: (event: FormEvent<HTMLFormElement>) => void; pending: boolean; failed: boolean; close: () => void;
};
type Props = {
 title: string; subtitle: string; entries: Entry[]; loading: boolean; failed: boolean; reload: () => void;
 kind: "projects" | "boards" | "shared"; back?: string; open?: boolean; showCreate?: () => void; create?: Create;
};

export function MobileWorkspace({title, subtitle, entries, loading, failed, reload, kind, back, open, showCreate, create}:Props){
 const [filter,setFilter]=useState("");
 const filtered=entries.filter(e=>e.name.toLowerCase().includes(filter.trim().toLowerCase()));
 const Icon=kind==="projects"?Folder:kind==="shared"?Users:Workflow;
 return <section className="flow-mobile-screen">
  {back&&<Link className="flow-mobile-back" to={back}><ArrowLeft size={17}/> Projects</Link>}
  <div className="flow-mobile-screen-title">
   <div><h1>{title}</h1><p>{subtitle}</p></div>
   {showCreate&&<Button color="primary" className="flow-mobile-new" onClick={showCreate} aria-label={create?.label??"Create"}><Plus size={23}/></Button>}
  </div>
  {entries.length>0&&<label className="flow-mobile-search"><span>{kind==="projects"?"Find a project":kind==="shared"?"Find a shared board":"Find a board"}</span>
   <Input value={filter} onChange={setFilter} placeholder={kind==="projects"?"Search projects":"Search boards"} clearable/>
  </label>}
  {loading?<p role="status">Loading <DotLoading/></p>:failed?<div className="flow-mobile-card"><p>Couldn’t load this list.</p><Button fill="none" onClick={reload}>Try again</Button></div>:filtered.length?
   <ul className="flow-mobile-list">{filtered.map(entry=><li key={entry.id}><Link to={entry.href}>
     <span className="flow-mobile-row-icon"><Icon size={21}/></span>
     <span className="flow-mobile-row-text"><strong>{entry.name}</strong><small>{entry.detail}</small></span><ChevronRight size={19} aria-hidden="true"/>
    </Link></li>)}</ul>:
   <div className="flow-mobile-card flow-mobile-empty"><FolderOpen size={28}/><strong>{filter.trim()?"No matches":kind==="shared"?"No shared boards yet":kind==="boards"?"No boards yet":"No projects yet"}</strong>
    <p>{filter.trim()?"Try a different search.":kind==="shared"?"Boards shared with you will appear here.":kind==="boards"?"Tap + to start drawing.":"Tap + to create your first project."}</p>
   </div>}
  {open&&create&&<Popup visible position="bottom" bodyClassName="flow-ai-sheet" onMaskClick={create.close}>
   <section className="flow-mobile-create" aria-label={create.label}>
     <div className="flow-mobile-screen-title"><h2>{create.label}</h2><Button fill="none" aria-label="Close create sheet" onClick={create.close}><X size={21}/></Button></div>
     <form onSubmit={create.submission}>
       <label>Name<Input placeholder={kind==="projects"?"Project name":"Board name"} value={create.name} onChange={create.setName} maxLength={100}/></label>
       {create.setDescription&&<label>Description (optional)<TextArea placeholder="What is this project for?" rows={3} value={create.description??""} onChange={create.setDescription} maxLength={480}/></label>}
       {create.failed&&<p role="alert" className="flow-ai-error">Couldn’t save. Try again.</p>}
       <Button block color="primary" type="submit" loading={create.pending} disabled={!create.name.trim()}><span className="flow-action-label"><FilePlus2 size={17}/>{create.label}</span></Button>
     </form>
   </section>
  </Popup>}
 </section>;
}

export function SharedWorkspace(){
 const shared=useSharedWithMe();
 return <MobileWorkspace kind="shared" title="Shared with me" subtitle="Boards your teammates invited you to." entries={(shared.data??[]).map(board=>({
  id:board.id,name:board.name,detail:`${board.project_name} · ${board.collaborator_role==="editor"?"Can edit":"View only"}`,href:`/diagrams/${board.id}`
 }))} loading={shared.isLoading} failed={shared.isError} reload={()=>void shared.refetch()}/>;
}

export function AccountWorkspace(){
 const user=useAppStore(state=>state.user);const logout=useLogout();
 return <section className="flow-mobile-screen">
   <div className="flow-mobile-screen-title"><div><h1>Account</h1><p>Your FlowBoard profile.</p></div></div>
   <div className="flow-mobile-card flow-account-card"><span className="flow-mobile-row-icon"><UserRound size={23}/></span><div><strong>{user.full_name||"FlowBoard user"}</strong><p>{user.email}</p></div></div>
   <div className="flow-mobile-card flow-account-card"><span>AI generations remaining</span><strong>{user.aiTokenValidation}</strong></div>
   <div className="flow-mobile-card"><Button block color="danger" fill="outline" onClick={()=>logout.mutate()} loading={logout.isPending}>Sign out</Button></div>
 </section>;
}

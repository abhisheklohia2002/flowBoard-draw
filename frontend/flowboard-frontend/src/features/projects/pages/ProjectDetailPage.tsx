import { MobileWorkspace } from "@/features/mobile/MobileWorkspace";
import { Button as MobileButton } from "antd-mobile";
import { FormEvent, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  FilePlus2,
  FolderKanban,
  Network,
  Plus,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateDiagram, useProjectDiagrams } from "@/features/diagrams/hooks/useDiagrams";


export function ProjectDetailPage() {
  const projectID = Number(useParams().projectID);
  const navigate = useNavigate();

  const diagrams = useProjectDiagrams(projectID);
  const createDiagram = useCreateDiagram(projectID);

  const [name, setName] = useState("");
  const [openCreate, setOpenCreate] = useState(false);

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const diagramName = name.trim();

    if (!diagramName) return;

    createDiagram.mutate(
      {
        name: diagramName,
      },
      {
        onSuccess: (board) => {
          setName("");
          setOpenCreate(false);
          if (openCreate && Number.isFinite(board.id)) navigate(`/diagrams/${board.id}`);
        },
      },
    );
  }

  const diagramCount = diagrams.data?.length ?? 0;

  return (
    <>
    <div className="flow-mobile-only">
      <MobileWorkspace title="Boards" subtitle="Draw, edit, or open an existing diagram." kind="boards" back="/projects"
       entries={(diagrams.data??[]).map(board=>({id:board.id,name:board.name,detail:"Diagram",href:`/diagrams/${board.id}`}))}
       loading={diagrams.isLoading} failed={diagrams.isError} reload={()=>void diagrams.refetch()} open={openCreate}
       showCreate={()=>setOpenCreate(true)} create={{label:"Create board",name,setName,
        submission:handleCreate,pending:createDiagram.isPending,failed:createDiagram.isError,close:()=>setOpenCreate(false)}}/>
    </div>
    <div className="flow-desktop-only flow-workspace mx-auto w-full max-w-7xl space-y-8 py-4 sm:px-2 sm:py-6">
      {/* Back */}
      <Link
        to="/projects"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to projects
      </Link>

      {/* Header */}
      <section className="flow-workspace-hero relative overflow-hidden rounded-3xl border">
        {/* decorative background */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-500/10 ring-1 ring-violet-500/20">
              <FolderKanban className="h-6 w-6 text-violet-600 dark:text-violet-400" />
            </div>

            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-700 dark:text-violet-300">
                  Project #{projectID}
                </span>
              </div>

              <p className="flow-eyebrow mb-2">WORKSPACE / DIAGRAMS</p>
              <h1 className="flow-workspace-heading">
                Project workspace
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                Create architecture diagrams, system flows and technical
                designs inside this workspace.
              </p>
            </div>
          </div>

          {/* Counter */}
          <div className="flex min-w-[160px] items-center gap-3 rounded-2xl border border-[#323651] bg-[#22263b] p-4 shadow-sm backdrop-blur">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10">
              <Network className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            </div>

            <div>
              <p className="text-xs text-muted-foreground">Diagrams</p>
              <p className="text-xl font-bold">{diagramCount}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Create diagram */}
      <Card className="overflow-hidden border-[#323651] bg-[#171d2c] shadow-xl shadow-black/10">
        <CardHeader className="border-b border-[#323651] bg-[#22263b] px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10">
              <FilePlus2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            </div>

            <div>
              <CardTitle className="text-lg">Create diagram</CardTitle>

              <CardDescription className="mt-1">
                Start a new canvas inside this project.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-5 sm:p-6">
          <form
            onSubmit={handleCreate}
            className="flex flex-col gap-4 sm:flex-row sm:items-end"
          >
            <div className="flex-1 space-y-2">
              <Label htmlFor="diagram-name">Diagram name</Label>

              <Input
                id="diagram-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Authentication architecture"
                autoComplete="off"
                required
                className="h-11 border-[#323651] bg-[#0F1620]"
              />
            </div>

            <MobileButton color="primary"
              type="submit"
              disabled={createDiagram.isPending || !name.trim()}
              className="h-11 w-full gap-2 bg-indigo-500 text-white hover:bg-indigo-400 sm:w-auto"
            >
              <Plus className="h-4 w-4" />

              {createDiagram.isPending
                ? "Creating..."
                : "Create diagram"}
            </MobileButton>
          </form>

          {createDiagram.isError && (
            <p className="mt-3 text-sm text-destructive">
              Failed to create diagram. Please try again.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Diagrams */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Your diagrams
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Open a canvas and continue designing.
            </p>
          </div>

          {diagramCount > 0 && (
            <span className="hidden rounded-full border border-[#323651] bg-[#22263b] px-3 py-1 text-xs font-medium text-muted-foreground sm:inline-flex">
              {diagramCount}{" "}
              {diagramCount === 1 ? "diagram" : "diagrams"}
            </span>
          )}
        </div>

        {/* Loading */}
        {diagrams.isLoading && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-[185px] animate-pulse rounded-2xl border border-[#323651] bg-[#171d2c] p-5"
              >
                <div className="h-11 w-11 rounded-xl bg-muted" />
                <div className="mt-6 h-4 w-1/2 rounded bg-muted" />
                <div className="mt-3 h-3 w-2/3 rounded bg-muted" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {diagrams.isError && (
          <Card className="border-destructive/30">
            <CardContent className="flex min-h-[200px] flex-col items-center justify-center p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10">
                <Network className="h-5 w-5 text-destructive" />
              </div>

              <h3 className="mt-4 font-semibold">
                Unable to load diagrams
              </h3>

              <p className="mt-1 text-sm text-muted-foreground">
                Something went wrong while loading this project.
              </p>

              <Button
                variant="outline"
                className="mt-5"
                onClick={() => diagrams.refetch()}
              >
                Try again
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Empty */}
        {!diagrams.isLoading &&
          !diagrams.isError &&
          diagramCount === 0 && (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-3xl border border-dashed border-[#323651] bg-[#101720] p-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10">
                <Network className="h-7 w-7 text-violet-600 dark:text-violet-400" />
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                No diagrams yet
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                Create your first diagram and start visualizing your
                system architecture.
              </p>
            </div>
          )}

        {/* Diagram cards */}
        {!diagrams.isLoading &&
          !diagrams.isError &&
          diagramCount > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {diagrams.data?.map((diagram) => (
                <Link
                  key={diagram.id}
                  to={`/diagrams/${diagram.id}`}
                  className="group min-w-0"
                >
                  <Card className="relative h-full min-h-[190px] overflow-hidden border-[#323651] bg-[#171d2c] transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-500/40 hover:bg-[#22263b] hover:shadow-xl hover:shadow-black/20">
                    {/* Top accent */}
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-500 via-indigo-500 to-purple-500 opacity-0 transition-opacity group-hover:opacity-100" />

                    <CardHeader className="h-full p-5 sm:p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 ring-1 ring-violet-500/10 transition group-hover:bg-violet-500">
                          <Network className="h-5 w-5 text-violet-600 transition-colors group-hover:text-white dark:text-violet-400" />
                        </div>

                        <div className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition group-hover:bg-violet-500/10 group-hover:text-violet-600 dark:group-hover:text-violet-400">
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </div>

                      <div className="mt-5">
                        <CardTitle className="truncate text-base transition-colors group-hover:text-violet-600 dark:group-hover:text-violet-400">
                          {diagram.name}
                        </CardTitle>

                        <CardDescription className="mt-2">
                          System design canvas
                        </CardDescription>
                      </div>

                      <div className="mt-auto pt-5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground group-hover:text-violet-600 dark:group-hover:text-violet-400">
                          Open canvas
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
          )}
      </section>
    </div>
    </>
  );
}

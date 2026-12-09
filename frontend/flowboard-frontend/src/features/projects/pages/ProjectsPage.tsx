import { MobileWorkspace } from "@/features/mobile/MobileWorkspace";
import { Button as MobileButton } from "antd-mobile";
import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  FolderKanban,
  LayoutDashboard,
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

import { SharedWithMeSection } from "@/components/SharedWithMeSection/SharedWithMeSection";
import { useCreateProject, useProjects } from "../hooks/useProjects";

export function ProjectsPage() {
  const projects = useProjects();
  const createProject = useCreateProject();

  const [name, setName] = useState("");
  const [openCreate, setOpenCreate] = useState(false);
  const [description, setDescription] = useState("");

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const projectName = name.trim();

    if (!projectName) return;

    createProject.mutate(
      {
        name: projectName,
        description: description.trim(),
      },
      {
        onSuccess: () => {
          setName("");
          setOpenCreate(false);
          setDescription("");
        },
      },
    );
  }

  const projectCount = projects.data?.length ?? 0;

  return (
    <>
    <div className="flow-mobile-only">
      <MobileWorkspace title="Projects" subtitle="All your workspaces in one place." kind="projects"
       entries={(projects.data??[]).map(project=>({id:project.id,name:project.name,detail:project.description||"Workspace",href:`/projects/${project.id}`}))}
       loading={projects.isLoading} failed={projects.isError} reload={()=>void projects.refetch()} open={openCreate}
       showCreate={()=>setOpenCreate(true)} create={{label:"Create project",name,setName,description,setDescription,
        submission:handleCreate,pending:createProject.isPending,failed:createProject.isError,close:()=>setOpenCreate(false)}}/>
    </div>
    <div className="flow-desktop-only flow-workspace mx-auto w-full max-w-7xl space-y-8 py-4 sm:px-2 sm:py-6">
      {/* Page header */}
      <section className="flow-workspace-hero relative overflow-hidden rounded-3xl border">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.08] via-[#121923] to-violet-500/[0.04]" />

        <div className="relative flex flex-col gap-6 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 shadow-sm">
              <LayoutDashboard className="h-5 w-5 text-indigo-400" />
            </div>

            <div>
              <p className="flow-eyebrow mb-2">WORKSPACE / PROJECTS</p>
              <h1 className="flow-workspace-heading">
                Your projects
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                Organize your system designs, architecture diagrams, flows, and
                technical ideas into separate workspaces.
              </p>
            </div>
          </div>

          <div className="flex w-full items-center gap-3 lg:w-auto">
            <div className="flex flex-1 items-center gap-3 rounded-2xl border border-[#323651] bg-[#22263b] px-4 py-3 shadow-sm lg:min-w-[170px]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <FolderKanban className="h-4 w-4 text-indigo-400" />
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Projects</p>
                <p className="text-lg font-semibold leading-none">
                  {projectCount}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Create project */}
      <Card className="overflow-hidden rounded-2xl border-[#323651] bg-[#171d2c] shadow-xl shadow-black/10">
        <CardHeader className="border-b border-[#323651] bg-[#22263b] px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Plus className="h-5 w-5 text-indigo-400" />
            </div>

            <div>
              <CardTitle className="text-lg">Create a new project</CardTitle>
              <CardDescription className="mt-1">
                Create a workspace, then start adding your diagrams.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-5 sm:p-6">
          <form
            onSubmit={handleCreate}
            className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] lg:items-end"
          >
            <div className="space-y-2">
              <Label htmlFor="project-name">Project name</Label>

              <Input
                id="project-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Payment Gateway"
                autoComplete="off"
                required
                className="border-[#323651] bg-[#0F1620] focus-visible:ring-indigo-400"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="project-description">Description</Label>

              <Input
                id="project-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Backend architecture and payment flows"
                autoComplete="off"
                className="border-[#323651] bg-[#0F1620] focus-visible:ring-indigo-400"
              />
            </div>

            <MobileButton color="primary"
              type="submit"
              className="flow-primary-action w-full lg:w-auto"
              disabled={createProject.isPending || !name.trim()}
            >
              <Plus className="h-4 w-4" />

              {createProject.isPending ? "Creating..." : "Create project"}
            </MobileButton>
          </form>

          {createProject.isError && (
            <p className="mt-4 text-sm text-destructive">
              Failed to create the project. Please try again.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Projects section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Recent projects
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Open a project to continue working on its diagrams.
            </p>
          </div>

          {!projects.isLoading && projectCount > 0 && (
            <span className="hidden rounded-full border border-[#323651] bg-[#22263b] px-3 py-1 text-xs font-medium text-slate-400 sm:inline-flex">
              {projectCount} {projectCount === 1 ? "project" : "projects"}
            </span>
          )}
        </div>

        {/* Loading */}
        {projects.isLoading && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-[190px] animate-pulse rounded-2xl border border-[#323651] bg-[#171d2c] p-5"
              >
                <div className="h-11 w-11 rounded-xl bg-muted" />

                <div className="mt-6 h-4 w-1/2 rounded bg-muted" />

                <div className="mt-3 h-3 w-full rounded bg-muted" />

                <div className="mt-2 h-3 w-2/3 rounded bg-muted" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {projects.isError && (
          <Card className="border-destructive/30">
            <CardContent className="flex flex-col items-center justify-center px-6 py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                <FolderKanban className="h-5 w-5 text-destructive" />
              </div>

              <h3 className="mt-4 font-semibold">Unable to load projects</h3>

              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Something went wrong while loading your projects.
              </p>

              <Button
                variant="outline"
                className="mt-5"
                onClick={() => projects.refetch()}
              >
                Try again
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Empty state */}
        {!projects.isLoading &&
          !projects.isError &&
          projectCount === 0 && (
            <Card className="rounded-3xl border-dashed border-[#323651] bg-[#101720]">
              <CardContent className="flex min-h-[260px] flex-col items-center justify-center px-5 py-12 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <FolderKanban className="h-6 w-6 text-primary" />
                </div>

                <h3 className="mt-5 text-lg font-semibold">
                  Create your first project
                </h3>

                <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                  Projects keep your system designs and diagrams organized.
                  Create one above and start building your architecture.
                </p>
              </CardContent>
            </Card>
          )}

        {/* Project grid */}
        {!projects.isLoading &&
          !projects.isError &&
          projectCount > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {projects.data?.map((project) => (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}`}
                  className="group min-w-0"
                >
                  <Card className="relative h-full min-h-[190px] overflow-hidden rounded-2xl border-[#323651] bg-[#171d2c] transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-500/40 hover:bg-[#22263b] hover:shadow-xl hover:shadow-black/20">
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/70 via-primary to-primary/30 opacity-0 transition-opacity group-hover:opacity-100" />

                    <CardHeader className="h-full p-5 sm:p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-500/15 bg-indigo-500/10 transition-colors group-hover:bg-indigo-500/20">
                          <FolderKanban className="h-5 w-5 text-indigo-400" />
                        </div>

                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-all group-hover:bg-primary/10 group-hover:text-primary">
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </div>

                      <div className="mt-5 min-w-0">
                        <CardTitle className="truncate text-lg transition-colors group-hover:text-indigo-300">
                          {project.name}
                        </CardTitle>

                        <CardDescription className="mt-2 line-clamp-2 min-h-10 leading-5">
                          {project.description?.trim() ||
                            "No description added yet."}
                        </CardDescription>
                      </div>

                      <div className="mt-auto pt-5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors group-hover:text-indigo-300">
                          Open workspace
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

      {/* Shared projects */}
      <section className="border-t border-[#323651] pt-8">
        <SharedWithMeSection />
      </section>
    </div>
    </>
  );
}

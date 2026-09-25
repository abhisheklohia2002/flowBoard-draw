import { Link } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  Pencil,
  Share2,
  UserCircle,
  Users,
  Workflow,
} from "lucide-react";

import { useSharedWithMe } from "@/features/diagrams/hooks/useDiagrams";

export function SharedWithMeSection() {
  const sharedQuery = useSharedWithMe();

  if (sharedQuery.isLoading) {
    return (
      <section className="space-y-4">
        <SectionHeader />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-[220px] animate-pulse rounded-2xl border border-[#263142] bg-[#121923] p-5"
            >
              <div className="flex justify-between">
                <div className="h-11 w-11 rounded-xl bg-muted" />
                <div className="h-6 w-16 rounded-full bg-muted" />
              </div>

              <div className="mt-6 h-4 w-1/2 rounded bg-muted" />
              <div className="mt-3 h-3 w-2/3 rounded bg-muted" />

              <div className="mt-6 border-t pt-4">
                <div className="h-3 w-1/3 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (sharedQuery.isError) {
    return (
      <section className="space-y-4">
        <SectionHeader />

        <div className="rounded-2xl border border-red-400/30 bg-red-400/5 p-6">
          <p className="text-sm font-medium text-destructive">
            Failed to load shared diagrams.
          </p>

          <button
            onClick={() => sharedQuery.refetch()}
            className="mt-2 text-sm font-medium text-foreground underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  const diagrams = sharedQuery.data ?? [];

  return (
    <section className="space-y-5">
      <SectionHeader count={diagrams.length} />

      {diagrams.length === 0 ? (
        <div className="relative overflow-hidden rounded-3xl border border-dashed border-[#263142] bg-[#101720] px-6 py-12 text-center">
          <div className="pointer-events-none absolute left-1/2 top-0 h-32 w-64 -translate-x-1/2 rounded-full bg-emerald-500/5 blur-3xl" />

          <div className="relative">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 ring-1 ring-emerald-500/20">
              <Users className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
            </div>

            <h3 className="mt-5 font-semibold">
              No shared diagrams yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Diagrams shared by your teammates and collaborators will
              appear here.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {diagrams.map((diagram) => {
            const isEditor = diagram.collaborator_role === "editor";

            return (
              <Link
                key={diagram.id}
                to={`/diagrams/${diagram.id}`}
                className="group min-w-0"
              >
                <article className="relative h-full min-h-[230px] overflow-hidden rounded-2xl border border-[#263142] bg-[#121923] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/30 hover:bg-[#151E2B] hover:shadow-xl hover:shadow-black/20 sm:p-6">
                  {/* Accent */}
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-green-500 opacity-0 transition-opacity group-hover:opacity-100" />

                  {/* Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 ring-1 ring-emerald-500/20">
                      <Workflow className="h-5 w-5 text-emerald-400" />
                    </div>

                    <span
                      className={[
                        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ring-1",
                        isEditor
                          ? "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300"
                          : "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-300",
                      ].join(" ")}
                    >
                      {isEditor ? (
                        <Pencil className="h-3 w-3" />
                      ) : (
                        <Eye className="h-3 w-3" />
                      )}

                      {diagram.collaborator_role}
                    </span>
                  </div>

                  {/* Diagram */}
                  <div className="mt-5">
                    <h3 className="truncate text-base font-semibold transition-colors group-hover:text-emerald-400">
                      {diagram.name}
                    </h3>

                    <p className="mt-1.5 truncate text-sm text-muted-foreground">
                      {diagram.project_name}
                    </p>
                  </div>

                  {/* Owner */}
                  <div className="mt-5 flex items-center gap-3 border-t pt-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#151E2B]">
                      <UserCircle className="h-5 w-5 text-muted-foreground" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium">
                        {diagram.owner_name}
                      </p>

                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        {diagram.owner_email}
                      </p>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <span className="truncate text-[11px] text-muted-foreground">
                      Updated{" "}
                      {new Date(
                        diagram.updated_at,
                      ).toLocaleDateString(undefined, {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>

                    <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-emerald-400 opacity-0 transition-all group-hover:opacity-100">
                      Open
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </article>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

function SectionHeader({ count }: { count?: number }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 ring-1 ring-emerald-500/20">
          <Share2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
        </div>

        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Shared with me
          </h2>

          <p className="mt-0.5 text-sm text-muted-foreground">
            Diagrams shared by your collaborators
          </p>
        </div>
      </div>

      {typeof count === "number" && count > 0 && (
        <span className="hidden rounded-full border border-[#263142] bg-[#151E2B] px-3 py-1 text-xs font-medium text-slate-400 sm:inline-flex">
          {count} {count === 1 ? "diagram" : "diagrams"}
        </span>
      )}
    </div>
  );
}

"use client";

import * as React from "react";
import { ChevronDown, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { hasMeasurableMetric } from "@/lib/ats-scorer";
import { cn } from "@/lib/utils";
import { useCVStore } from "@/store/use-cv-store";

export function ProjectsForm() {
  const projects = useCVStore((s) => s.cv.projects);
  const addProject = useCVStore((s) => s.addProject);
  const updateProject = useCVStore((s) => s.updateProject);
  const removeProject = useCVStore((s) => s.removeProject);
  const addProjectHighlight = useCVStore((s) => s.addProjectHighlight);
  const updateProjectHighlight = useCVStore((s) => s.updateProjectHighlight);
  const removeProjectHighlight = useCVStore((s) => s.removeProjectHighlight);

  const [expandedId, setExpandedId] = React.useState<string | null>(
    projects[0]?.id ?? null
  );

  const handleAdd = () => {
    const prevIds = new Set(projects.map((p) => p.id));
    addProject();
    setTimeout(() => {
      const latest = useCVStore
        .getState()
        .cv.projects.find((p) => !prevIds.has(p.id));
      if (latest) setExpandedId(latest.id);
    }, 0);
  };

  return (
    <div className="space-y-4">
      {projects.length === 0 ? (
        <div className="rounded-md border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
          Belum ada proyek portofolio.
        </div>
      ) : (
        <div className="space-y-2.5">
          {projects.map((item, idx) => {
            const isOpen = expandedId === item.id;
            const title = item.name.trim() || `Proyek #${idx + 1}`;
            return (
              <div
                key={item.id}
                className="rounded-lg border border-border bg-card transition-all duration-150 hover:border-slate-300 dark:hover:border-white/[0.18]"
              >
                <div className="flex items-center gap-2 px-3.5 py-2.5">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : item.id)}
                    className="flex flex-1 items-center justify-between gap-3 text-left min-w-0 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {title}
                      </p>
                      {item.techStack.trim() && (
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {item.techStack}
                        </p>
                      )}
                    </div>
                    <ChevronDown
                      className={cn(
                        "size-4 text-muted-foreground transition-transform duration-150 shrink-0",
                        isOpen && "rotate-180 text-foreground"
                      )}
                    />
                  </button>
                  <button
                    type="button"
                    aria-label="Hapus proyek"
                    onClick={() => removeProject(item.id)}
                    className="p-1.5 rounded text-muted-foreground hover:text-destructive transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>

                {isOpen && (
                  <div className="px-3.5 pb-4 pt-3 border-t border-border/70 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                          Nama Proyek
                        </label>
                        <Input
                          value={item.name}
                          onChange={(e) =>
                            updateProject(item.id, { name: e.target.value })
                          }
                          placeholder="FinTrack — Cashflow App"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                          Tech Stack
                        </label>
                        <Input
                          value={item.techStack}
                          onChange={(e) =>
                            updateProject(item.id, {
                              techStack: e.target.value,
                            })
                          }
                          placeholder="Next.js, TypeScript, Tailwind"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                        Live Demo / Repository URL (Opsional)
                      </label>
                      <Input
                        value={item.link ?? ""}
                        onChange={(e) =>
                          updateProject(item.id, { link: e.target.value })
                        }
                        placeholder="https://github.com/username/proyek"
                      />
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-muted-foreground">
                          Poin Implementasi &amp; Dampak
                        </span>
                        <button
                          type="button"
                          onClick={() => addProjectHighlight(item.id)}
                          className="text-xs font-medium text-foreground hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="size-3" />
                          Tambah Poin
                        </button>
                      </div>

                      <div className="space-y-2">
                        {item.highlights.map((bullet, bIdx) => {
                          const hasMetric = hasMeasurableMetric(bullet);
                          return (
                            <div
                              key={bIdx}
                              className="flex items-center gap-2"
                            >
                              <span
                                title={
                                  hasMetric
                                    ? "Mengandung metrik terukur"
                                    : "Tambahkan angka (%, 2x, 100ms, pengguna)"
                                }
                                className={cn(
                                  "h-1.5 w-1.5 rounded-full shrink-0",
                                  hasMetric
                                    ? "bg-ats-good"
                                    : "bg-muted-foreground/30"
                                )}
                              />
                              <Input
                                value={bullet}
                                onChange={(e) =>
                                  updateProjectHighlight(
                                    item.id,
                                    bIdx,
                                    e.target.value
                                  )
                                }
                                placeholder="Mencapai skor Lighthouse 98 dan memproses 1.000+ entri..."
                              />
                              <button
                                type="button"
                                aria-label="Hapus poin"
                                onClick={() =>
                                  removeProjectHighlight(item.id, bIdx)
                                }
                                className="p-1.5 text-muted-foreground hover:text-destructive transition-colors cursor-pointer shrink-0"
                              >
                                <X className="size-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleAdd}
        className="w-full h-9 rounded-md border-dashed bg-transparent"
      >
        <Plus className="size-3.5 mr-1.5" />
        Tambah Proyek
      </Button>
    </div>
  );
}

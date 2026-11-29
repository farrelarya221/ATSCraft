"use client";

import * as React from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useCVStore } from "@/store/use-cv-store";

export function EducationForm() {
  const education = useCVStore((s) => s.cv.education);
  const addEducation = useCVStore((s) => s.addEducation);
  const updateEducation = useCVStore((s) => s.updateEducation);
  const removeEducation = useCVStore((s) => s.removeEducation);

  const [expandedId, setExpandedId] = React.useState<string | null>(
    education[0]?.id ?? null
  );

  const handleAdd = () => {
    const prevIds = new Set(education.map((e) => e.id));
    addEducation();
    setTimeout(() => {
      const latest = useCVStore
        .getState()
        .cv.education.find((e) => !prevIds.has(e.id));
      if (latest) setExpandedId(latest.id);
    }, 0);
  };

  return (
    <div className="space-y-4">
      {education.length === 0 ? (
        <div className="rounded-md border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
          Belum ada riwayat pendidikan.
        </div>
      ) : (
        <div className="space-y-2.5">
          {education.map((item, idx) => {
            const isOpen = expandedId === item.id;
            const title = item.institution.trim() || `Pendidikan #${idx + 1}`;
            const sub = [item.degree.trim(), item.period.trim()]
              .filter(Boolean)
              .join(" · ");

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
                      {sub && (
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {sub}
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
                    aria-label="Hapus pendidikan"
                    onClick={() => removeEducation(item.id)}
                    className="p-1.5 rounded text-muted-foreground hover:text-destructive transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>

                {isOpen && (
                  <div className="px-3.5 pb-4 pt-3 border-t border-border/70 space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                        Institusi / Universitas
                      </label>
                      <Input
                        value={item.institution}
                        onChange={(e) =>
                          updateEducation(item.id, {
                            institution: e.target.value,
                          })
                        }
                        placeholder="Institut Teknologi Bandung"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                        Gelar &amp; Jurusan
                      </label>
                      <Input
                        value={item.degree}
                        onChange={(e) =>
                          updateEducation(item.id, { degree: e.target.value })
                        }
                        placeholder="S1 Teknik Informatika"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                          Lokasi
                        </label>
                        <Input
                          value={item.location}
                          onChange={(e) =>
                            updateEducation(item.id, {
                              location: e.target.value,
                            })
                          }
                          placeholder="Bandung"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                          Periode
                        </label>
                        <Input
                          value={item.period}
                          onChange={(e) =>
                            updateEducation(item.id, {
                              period: e.target.value,
                            })
                          }
                          placeholder="2022 – Sekarang"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                          IPK / GPA
                        </label>
                        <Input
                          value={item.gpa ?? ""}
                          onChange={(e) =>
                            updateEducation(item.id, { gpa: e.target.value })
                          }
                          placeholder="3.82 / 4.00"
                        />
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
        Tambah Pendidikan
      </Button>
    </div>
  );
}

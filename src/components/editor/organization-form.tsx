"use client";

import * as React from "react";
import { ChevronDown, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { hasMeasurableMetric } from "@/lib/ats-scorer";
import { cn } from "@/lib/utils";
import { useCVStore } from "@/store/use-cv-store";

export function OrganizationForm() {
  const organization = useCVStore((s) => s.cv.organization ?? []);
  const addOrganization = useCVStore((s) => s.addOrganization);
  const updateOrganization = useCVStore((s) => s.updateOrganization);
  const removeOrganization = useCVStore((s) => s.removeOrganization);
  const addOrganizationHighlight = useCVStore(
    (s) => s.addOrganizationHighlight
  );
  const updateOrganizationHighlight = useCVStore(
    (s) => s.updateOrganizationHighlight
  );
  const removeOrganizationHighlight = useCVStore(
    (s) => s.removeOrganizationHighlight
  );

  const [expandedId, setExpandedId] = React.useState<string | null>(
    organization[0]?.id ?? null
  );

  const handleAdd = () => {
    const prevIds = new Set(organization.map((e) => e.id));
    addOrganization();
    setTimeout(() => {
      const latest = (useCVStore.getState().cv.organization ?? []).find(
        (e) => !prevIds.has(e.id)
      );
      if (latest) setExpandedId(latest.id);
    }, 0);
  };

  return (
    <div className="space-y-4">
      {organization.length === 0 ? (
        <div className="rounded-md border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
          Belum ada pengalaman organisasi atau kepanitiaan.
        </div>
      ) : (
        <div className="space-y-2.5">
          {organization.map((item, idx) => {
            const isOpen = expandedId === item.id;
            const title =
              item.role.trim() || item.company.trim() || `Organisasi #${idx + 1}`;
            const sub = [
              item.role.trim() && item.company.trim() ? item.company.trim() : "",
              [item.startDate, item.endDate].filter(Boolean).join(" – "),
            ]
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
                    aria-label="Hapus organisasi"
                    onClick={() => removeOrganization(item.id)}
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
                          Jabatan / Divisi
                        </label>
                        <Input
                          value={item.role}
                          onChange={(e) =>
                            updateOrganization(item.id, {
                              role: e.target.value,
                            })
                          }
                          placeholder="Staf Logistik / Dana Usaha"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                          Nama Organisasi / Acara
                        </label>
                        <Input
                          value={item.company}
                          onChange={(e) =>
                            updateOrganization(item.id, {
                              company: e.target.value,
                            })
                          }
                          placeholder="BEM Fakultas / Event Kampus"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                          Lokasi (Opsional)
                        </label>
                        <Input
                          value={item.location}
                          onChange={(e) =>
                            updateOrganization(item.id, {
                              location: e.target.value,
                            })
                          }
                          placeholder="Yogyakarta"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                          Mulai
                        </label>
                        <Input
                          value={item.startDate}
                          onChange={(e) =>
                            updateOrganization(item.id, {
                              startDate: e.target.value,
                            })
                          }
                          placeholder="Opsional"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                          Selesai
                        </label>
                        <Input
                          value={item.endDate}
                          onChange={(e) =>
                            updateOrganization(item.id, {
                              endDate: e.target.value,
                            })
                          }
                          placeholder="Opsional"
                        />
                      </div>
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-muted-foreground">
                          Poin Kontribusi
                        </span>
                        <button
                          type="button"
                          onClick={() => addOrganizationHighlight(item.id)}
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
                                    : "Tambahkan angka (%, 2x, 100+ peserta)"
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
                                  updateOrganizationHighlight(
                                    item.id,
                                    bIdx,
                                    e.target.value
                                  )
                                }
                                placeholder="Mengelola logistik untuk 300+ peserta..."
                              />
                              <button
                                type="button"
                                aria-label="Hapus poin"
                                onClick={() =>
                                  removeOrganizationHighlight(item.id, bIdx)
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
        Tambah Pengalaman Organisasi
      </Button>
    </div>
  );
}

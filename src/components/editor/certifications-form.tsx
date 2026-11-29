"use client";

import * as React from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useCVStore } from "@/store/use-cv-store";

export function CertificationsForm() {
  const certifications = useCVStore((s) => s.cv.certifications ?? []);
  const addCertification = useCVStore((s) => s.addCertification);
  const updateCertification = useCVStore((s) => s.updateCertification);
  const removeCertification = useCVStore((s) => s.removeCertification);

  const [expandedId, setExpandedId] = React.useState<string | null>(
    certifications[0]?.id ?? null
  );

  const handleAdd = () => {
    const prevIds = new Set(certifications.map((c) => c.id));
    addCertification();
    setTimeout(() => {
      const latest = (useCVStore.getState().cv.certifications ?? []).find(
        (c) => !prevIds.has(c.id)
      );
      if (latest) setExpandedId(latest.id);
    }, 0);
  };

  return (
    <div className="space-y-4">
      {certifications.length === 0 ? (
        <div className="rounded-md border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
          Belum ada sertifikat atau lisensi.
        </div>
      ) : (
        <div className="space-y-2.5">
          {certifications.map((item, idx) => {
            const isOpen = expandedId === item.id;
            const title = item.name.trim() || `Sertifikat #${idx + 1}`;
            const sub = [item.issuer.trim(), item.date.trim()]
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
                    aria-label="Hapus sertifikat"
                    onClick={() => removeCertification(item.id)}
                    className="p-1.5 rounded text-muted-foreground hover:text-destructive transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>

                {isOpen && (
                  <div className="px-3.5 pb-4 pt-3 border-t border-border/70 space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                        Nama Sertifikat / Pelatihan
                      </label>
                      <Input
                        value={item.name}
                        onChange={(e) =>
                          updateCertification(item.id, { name: e.target.value })
                        }
                        placeholder="Micro Skill Digital Talent Scholarship 2025"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                          Penerbit / Penyelenggara
                        </label>
                        <Input
                          value={item.issuer}
                          onChange={(e) =>
                            updateCertification(item.id, {
                              issuer: e.target.value,
                            })
                          }
                          placeholder="Komdigi"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                          Tanggal / Tahun
                        </label>
                        <Input
                          value={item.date}
                          onChange={(e) =>
                            updateCertification(item.id, {
                              date: e.target.value,
                            })
                          }
                          placeholder="16 September 2025"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                        Link Sertifikat (Google Drive / Kredensial URL)
                      </label>
                      <Input
                        value={item.url ?? ""}
                        onChange={(e) =>
                          updateCertification(item.id, { url: e.target.value })
                        }
                        placeholder="https://drive.google.com/..."
                      />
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
        Tambah Sertifikat
      </Button>
    </div>
  );
}

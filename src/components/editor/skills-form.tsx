"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { QuickFixBanner } from "@/components/editor/quick-fix-banner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCVStore } from "@/store/use-cv-store";

export function SkillsForm() {
  const skills = useCVStore((s) => s.cv.skills);
  const addSkillGroup = useCVStore((s) => s.addSkillGroup);
  const updateSkillGroup = useCVStore((s) => s.updateSkillGroup);
  const removeSkillGroup = useCVStore((s) => s.removeSkillGroup);

  const totalTokens = skills
    .flatMap((g) => g.items.split(","))
    .map((s) => s.trim())
    .filter(Boolean).length;

  return (
    <div className="space-y-4">
      <QuickFixBanner checkIds={["skills"]} />

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Kelompokkan skill dengan koma agar mudah dipindai ATS.</span>
        <span className="font-mono tabular-nums">
          {skills.length} kategori · {totalTokens} skill
        </span>
      </div>

      {skills.length === 0 ? (
        <div className="rounded-md border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
          Belum ada kategori keahlian.
        </div>
      ) : (
        <div className="divide-y divide-border border-y border-border">
          {skills.map((group) => (
            <div key={group.id} className="py-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Kategori
                  </label>
                  <Input
                    value={group.category}
                    onChange={(e) =>
                      updateSkillGroup(group.id, { category: e.target.value })
                    }
                    placeholder="Languages / Frameworks"
                  />
                </div>
                <button
                  type="button"
                  aria-label="Hapus kategori skill"
                  onClick={() => removeSkillGroup(group.id)}
                  className="mt-5 p-1.5 rounded text-muted-foreground hover:text-destructive transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Daftar Keahlian (pisahkan dengan koma)
                </label>
                <Input
                  value={group.items}
                  onChange={(e) =>
                    updateSkillGroup(group.id, { items: e.target.value })
                  }
                  placeholder="React, Next.js, TypeScript, Tailwind CSS"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => addSkillGroup()}
        className="w-full h-9 rounded-md border-dashed bg-transparent"
      >
        <Plus className="size-3.5 mr-1.5" />
        Tambah Kategori Keahlian
      </Button>
    </div>
  );
}

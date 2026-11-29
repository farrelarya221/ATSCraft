"use client";

import * as React from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Award,
  Briefcase,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  GraduationCap,
  GripVertical,
  Upload,
  User,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { CertificationsForm } from "@/components/editor/certifications-form";
import { EducationForm } from "@/components/editor/education-form";
import { ExperienceForm } from "@/components/editor/experience-form";
import { OrganizationForm } from "@/components/editor/organization-form";
import { PersonalInfoForm } from "@/components/editor/personal-info-form";
import { ProjectsForm } from "@/components/editor/projects-form";
import { SkillsForm } from "@/components/editor/skills-form";
import { SummaryForm } from "@/components/editor/summary-form";
import { cn, countWords } from "@/lib/utils";
import { useCVStore } from "@/store/use-cv-store";
import type { SectionId } from "@/types/cv";

const SECTION_META: Record<
  SectionId,
  { title: string; shortLabel: string; description: string; icon: LucideIcon }
> = {
  summary: {
    title: "Ringkasan Profesional",
    shortLabel: "Ringkasan",
    description: "Paragraf singkat 25–75 kata yang merangkum keahlian utama.",
    icon: FileText,
  },
  experience: {
    title: "Pengalaman Kerja",
    shortLabel: "Pengalaman",
    description: "Riwayat pekerjaan atau magang beserta metrik pencapaian.",
    icon: Briefcase,
  },
  organization: {
    title: "Pengalaman Organisasi",
    shortLabel: "Organisasi",
    description: "Peran kepanitiaan, himpunan, atau kegiatan sukarela.",
    icon: Users,
  },
  projects: {
    title: "Proyek Portofolio",
    shortLabel: "Proyek",
    description: "Proyek aplikasi, riset, atau karya relevan beserta tautan.",
    icon: FolderKanban,
  },
  education: {
    title: "Pendidikan",
    shortLabel: "Pendidikan",
    description: "Riwayat pendidikan formal, jurusan, periode, dan IPK.",
    icon: GraduationCap,
  },
  skills: {
    title: "Keahlian Teknis",
    shortLabel: "Skill",
    description: "Daftar skill yang dikelompokkan per kategori untuk ATS.",
    icon: Wrench,
  },
  certifications: {
    title: "Sertifikat & Lisensi",
    shortLabel: "Sertifikat",
    description: "Sertifikat pelatihan, penerbit, tanggal, dan tautan.",
    icon: Award,
  },
};

interface SortableRailItemProps {
  id: SectionId;
  label: string;
  countText: string;
  icon: LucideIcon;
  isActive: boolean;
  isHidden: boolean;
  onSelect: () => void;
}

function SortableRailItem({
  id,
  label,
  countText,
  icon: Icon,
  isActive,
  isHidden,
  onSelect,
}: SortableRailItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group flex items-center gap-1 rounded-md px-1.5 py-1.5 text-xs transition-all duration-150 border-l-2",
        isActive
          ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium border-l-[#2563EB]"
          : "border-l-transparent text-muted-foreground hover:text-foreground hover:bg-muted/70 dark:hover:bg-white/[0.05]",
        isDragging && "z-20 opacity-90 shadow-lg bg-card",
        isHidden && "opacity-50"
      )}
    >
      <button
        type="button"
        aria-label={`Geser urutan ${label}`}
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-0.5 text-muted-foreground/50 hover:text-foreground touch-none shrink-0 transition-colors"
      >
        <GripVertical className="size-3" />
      </button>

      <button
        type="button"
        onClick={onSelect}
        className="flex flex-1 items-center justify-between gap-1.5 text-left min-w-0 cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5 min-w-0">
          <Icon className="size-3.5 shrink-0" />
          <span className={cn("truncate", isHidden && "line-through")}>
            {label}
          </span>
        </span>
        <span
          className={cn(
            "font-mono text-[10px] tabular-nums shrink-0 rounded-full px-1.5 py-0.5 leading-none",
            isActive
              ? "bg-blue-500/15 text-blue-600 dark:text-blue-400"
              : "bg-secondary/80 dark:bg-white/[0.06] text-muted-foreground"
          )}
        >
          {countText}
        </span>
      </button>
    </div>
  );
}

interface SortableHorizontalTabProps {
  id: SectionId;
  label: string;
  countText: string;
  icon: LucideIcon;
  isActive: boolean;
  isHidden: boolean;
  onSelect: () => void;
}

function SortableHorizontalTab({
  id,
  label,
  countText,
  icon: Icon,
  isActive,
  isHidden,
  onSelect,
}: SortableHorizontalTabProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "shrink-0 inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs transition-all duration-150 border-b-2",
        isActive
          ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium border-b-[#2563EB]"
          : "border-b-transparent text-muted-foreground hover:text-foreground hover:bg-muted/70 dark:hover:bg-white/[0.05]",
        isDragging && "z-20 opacity-90 shadow-lg bg-card",
        isHidden && "opacity-50"
      )}
    >
      <button
        type="button"
        aria-label={`Geser urutan ${label}`}
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-muted-foreground/50 hover:text-foreground touch-none"
      >
        <GripVertical className="size-3" />
      </button>
      <button
        type="button"
        onClick={onSelect}
        className="inline-flex items-center gap-1.5 cursor-pointer"
      >
        <Icon className="size-3 shrink-0" />
        <span className={cn(isHidden && "line-through")}>{label}</span>
        <span
          className={cn(
            "font-mono text-[10px] tabular-nums rounded-full px-1.5 py-0.5 leading-none",
            isActive
              ? "bg-blue-500/15 text-blue-600 dark:text-blue-400"
              : "bg-secondary/80 dark:bg-white/[0.06] text-muted-foreground"
          )}
        >
          {countText}
        </span>
      </button>
    </div>
  );
}

interface EditorPanelProps {
  onOpenUploadModal?: () => void;
}

export function EditorPanel({ onOpenUploadModal }: EditorPanelProps) {
  const cv = useCVStore((s) => s.cv);
  const activeSection = useCVStore((s) => s.activeSection);
  const setActiveSection = useCVStore((s) => s.setActiveSection);
  const reorderSections = useCVStore((s) => s.reorderSections);
  const toggleSectionVisibility = useCVStore((s) => s.toggleSectionVisibility);

  const canvasRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.scrollTop = 0;
    }
  }, [activeSection]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = cv.sectionOrder.indexOf(active.id as SectionId);
    const newIndex = cv.sectionOrder.indexOf(over.id as SectionId);
    if (oldIndex !== -1 && newIndex !== -1) {
      reorderSections(arrayMove(cv.sectionOrder, oldIndex, newIndex));
    }
  };

  const getSectionCount = (id: SectionId): string => {
    switch (id) {
      case "summary":
        return `${countWords(cv.summary)}w`;
      case "experience":
        return `${cv.experience.length}`;
      case "organization":
        return `${cv.organization?.length ?? 0}`;
      case "projects":
        return `${cv.projects.length}`;
      case "education":
        return `${cv.education.length}`;
      case "skills":
        return `${cv.skills.length}`;
      case "certifications":
        return `${cv.certifications?.length ?? 0}`;
    }
  };

  const totalCVWords = React.useMemo(() => {
    const chunks = [
      cv.personalInfo.fullName,
      cv.personalInfo.headline,
      cv.summary,
      ...cv.experience.flatMap((e) => [e.company, e.role, ...e.highlights]),
      ...(cv.organization ?? []).flatMap((o) => [
        o.company,
        o.role,
        ...o.highlights,
      ]),
      ...cv.projects.flatMap((p) => [p.name, p.techStack, ...p.highlights]),
      ...cv.education.flatMap((ed) => [ed.institution, ed.degree]),
      ...cv.skills.flatMap((s) => [s.category, s.items]),
      ...(cv.certifications ?? []).flatMap((c) => [c.name, c.issuer]),
    ];
    return countWords(chunks.join(" "));
  }, [cv]);

  const renderActiveSectionBody = () => {
    switch (activeSection) {
      case "personalInfo":
        return <PersonalInfoForm />;
      case "summary":
        return <SummaryForm />;
      case "experience":
        return <ExperienceForm />;
      case "organization":
        return <OrganizationForm />;
      case "projects":
        return <ProjectsForm />;
      case "education":
        return <EducationForm />;
      case "skills":
        return <SkillsForm />;
      case "certifications":
        return <CertificationsForm />;
    }
  };

  const isToggleable = activeSection !== "personalInfo";
  const isSectionHidden =
    isToggleable && cv.hiddenSections.includes(activeSection);

  const activeHeader =
    activeSection === "personalInfo"
      ? {
          title: "Identitas & Tautan Profil",
          description:
            "Informasi kontak utama dan tautan profesional pada header CV.",
        }
      : SECTION_META[activeSection];

  return (
    <div className="flex flex-col h-full bg-editor-bg min-h-0">
      <div className="flex flex-col xl:flex-row flex-1 min-h-0 overflow-hidden">
        {/* Slim Vertical Rail (Desktop xl+) */}
        <aside
          aria-label="Navigasi seksi CV"
          className="hidden xl:flex flex-col w-[184px] shrink-0 border-r border-border py-3 px-2.5 select-none overflow-y-auto"
        >
          <button
            type="button"
            onClick={() => setActiveSection("personalInfo")}
            className={cn(
              "flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-all duration-150 cursor-pointer border-l-2",
              activeSection === "personalInfo"
                ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium border-l-[#2563EB]"
                : "border-l-transparent text-muted-foreground hover:text-foreground hover:bg-muted/70 dark:hover:bg-white/[0.05]"
            )}
          >
            <span className="inline-flex items-center gap-1.5">
              <User className="size-3.5 shrink-0" />
              <span>Profil</span>
            </span>
          </button>

          <div className="my-2.5 border-t border-border" />

          <p className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/80">
            Urutan Seksi
          </p>

          <DndContext
            id="cv-rail-dnd"
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={cv.sectionOrder}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-0.5">
                {cv.sectionOrder.map((secId) => (
                  <SortableRailItem
                    key={secId}
                    id={secId}
                    label={SECTION_META[secId].shortLabel}
                    countText={getSectionCount(secId)}
                    icon={SECTION_META[secId].icon}
                    isActive={activeSection === secId}
                    isHidden={cv.hiddenSections.includes(secId)}
                    onSelect={() => setActiveSection(secId)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </aside>

        {/* Horizontal Section Tabs (< xl) */}
        <div className="flex xl:hidden items-center gap-1 overflow-x-auto border-b border-border px-3 py-2 shrink-0 select-none">
          <button
            type="button"
            onClick={() => setActiveSection("personalInfo")}
            className={cn(
              "shrink-0 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs transition-all duration-150 cursor-pointer border-b-2",
              activeSection === "personalInfo"
                ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium border-b-[#2563EB]"
                : "border-b-transparent text-muted-foreground hover:text-foreground hover:bg-muted/70 dark:hover:bg-white/[0.05]"
            )}
          >
            <User className="size-3 shrink-0" />
            <span>Profil</span>
          </button>

          <DndContext
            id="cv-tabs-dnd"
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={cv.sectionOrder}
              strategy={horizontalListSortingStrategy}
            >
              <div className="flex items-center gap-1">
                {cv.sectionOrder.map((secId) => (
                  <SortableHorizontalTab
                    key={secId}
                    id={secId}
                    label={SECTION_META[secId].shortLabel}
                    countText={getSectionCount(secId)}
                    icon={SECTION_META[secId].icon}
                    isActive={activeSection === secId}
                    isHidden={cv.hiddenSections.includes(secId)}
                    onSelect={() => setActiveSection(secId)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>

        {/* Active Section Canvas */}
        <div ref={canvasRef} className="flex-1 overflow-y-auto p-6">
          <div className="max-w-xl mx-auto">
            <div className="pb-4 mb-6 border-b border-border flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                  {activeHeader.title}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {activeHeader.description}
                </p>
              </div>

              {isToggleable && (
                <button
                  type="button"
                  onClick={() => toggleSectionVisibility(activeSection)}
                  className={cn(
                    "shrink-0 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs transition-all duration-150 cursor-pointer",
                    isSectionHidden
                      ? "text-muted-foreground hover:text-foreground bg-muted dark:bg-white/[0.06]"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted dark:hover:bg-white/[0.06]"
                  )}
                >
                  {isSectionHidden ? (
                    <EyeOff className="size-3.5" />
                  ) : (
                    <Eye className="size-3.5" />
                  )}
                  <span>
                    {isSectionHidden ? "Disembunyikan" : "Tampilkan di CV"}
                  </span>
                </button>
              )}
            </div>

            {renderActiveSectionBody()}
          </div>
        </div>
      </div>

      {/* Slim Footer Status Bar (h-9) */}
      <footer className="no-print h-9 shrink-0 border-t border-border bg-editor-bg px-4 flex items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2 text-muted-foreground min-w-0">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
          <span className="truncate">Tersimpan otomatis di browser</span>
          <span className="text-border hidden sm:inline">·</span>
          <span className="font-mono tabular-nums hidden sm:inline">
            {totalCVWords} kata
          </span>
        </div>

        {onOpenUploadModal && (
          <button
            type="button"
            onClick={onOpenUploadModal}
            className="inline-flex items-center gap-1.5 font-medium text-blue-600 dark:text-blue-400 hover:underline transition-colors cursor-pointer shrink-0"
          >
            <Upload className="size-3" />
            <span>Upload &amp; Perbaiki CV</span>
          </button>
        )}
      </footer>
    </div>
  );
}

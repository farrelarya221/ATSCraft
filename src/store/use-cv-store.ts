"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { SEED_CV_NEEDS_FIX, SEED_CV_OPTIMAL } from "@/data/seed-cv";
import { evaluateATSScore } from "@/lib/ats-scorer";
import { ALL_SECTION_IDS, createId } from "@/lib/utils";
import type {
  ATSCheckId,
  CertificationItem,
  CVData,
  EducationItem,
  ExperienceItem,
  PersonalInfo,
  ProjectItem,
  SectionId,
  SkillGroup,
  TemplateId,
} from "@/types/cv";

export type PreviewMode = "live" | "compare";

interface CVStoreState {
  cv: CVData;
  originalCV: CVData | null;
  originalScore: number | null;
  originalFilePreviews: string[];
  previewMode: PreviewMode;
  activeQuickFixId: ATSCheckId | null;
  hasHydrated: boolean;
  revision: number;
  activeSection: SectionId | "personalInfo";
  openSections: Record<SectionId | "personalInfo", boolean>;

  setHasHydrated: (hydrated: boolean) => void;
  setPreviewMode: (mode: PreviewMode) => void;
  setActiveSection: (section: SectionId | "personalInfo") => void;
  toggleSectionOpen: (section: SectionId | "personalInfo") => void;
  setAllSectionsOpen: (open: boolean) => void;
  openQuickFix: (
    checkId: ATSCheckId,
    targetSection: SectionId | "personalInfo"
  ) => void;
  dismissQuickFix: () => void;
  captureOriginalSnapshot: () => void;

  updatePersonalInfo: (info: Partial<PersonalInfo>) => void;
  updateSummary: (summary: string) => void;
  setTemplate: (template: TemplateId) => void;
  reorderSections: (nextOrder: SectionId[]) => void;
  toggleSectionVisibility: (section: SectionId) => void;

  // Experience actions
  addExperience: () => void;
  updateExperience: (id: string, patch: Partial<ExperienceItem>) => void;
  removeExperience: (id: string) => void;
  addExperienceHighlight: (id: string, initialText?: string) => void;
  updateExperienceHighlight: (id: string, index: number, value: string) => void;
  removeExperienceHighlight: (id: string, index: number) => void;

  // Organization actions
  addOrganization: () => void;
  updateOrganization: (id: string, patch: Partial<ExperienceItem>) => void;
  removeOrganization: (id: string) => void;
  addOrganizationHighlight: (id: string, initialText?: string) => void;
  updateOrganizationHighlight: (id: string, index: number, value: string) => void;
  removeOrganizationHighlight: (id: string, index: number) => void;

  // Project actions
  addProject: () => void;
  updateProject: (id: string, patch: Partial<ProjectItem>) => void;
  removeProject: (id: string) => void;
  addProjectHighlight: (id: string, initialText?: string) => void;
  updateProjectHighlight: (id: string, index: number, value: string) => void;
  removeProjectHighlight: (id: string, index: number) => void;

  // Education actions
  addEducation: () => void;
  updateEducation: (id: string, patch: Partial<EducationItem>) => void;
  removeEducation: (id: string) => void;

  // Skills actions
  addSkillGroup: (initialCategory?: string, initialItems?: string) => void;
  updateSkillGroup: (id: string, patch: Partial<SkillGroup>) => void;
  removeSkillGroup: (id: string) => void;

  // Certifications actions
  addCertification: () => void;
  updateCertification: (id: string, patch: Partial<CertificationItem>) => void;
  removeCertification: (id: string) => void;

  // Import & Presets
  applyImportedCV: (
    parsed: Partial<CVData>,
    originalFilePreviews?: string[]
  ) => void;
  importFullCV: (data: CVData) => void;
  resetDemo: () => void;
  loadMessyDemo: () => void;
}

function cloneCV(data: CVData): CVData {
  return JSON.parse(JSON.stringify(data)) as CVData;
}

function normalizeSectionOrder(order?: SectionId[]): SectionId[] {
  const base = Array.isArray(order)
    ? order.filter((id) => ALL_SECTION_IDS.includes(id))
    : [];
  for (const id of ALL_SECTION_IDS) {
    if (!base.includes(id)) base.push(id);
  }
  return base;
}

export const useCVStore = create<CVStoreState>()(
  persist(
    (set) => ({
      cv: cloneCV(SEED_CV_OPTIMAL),
      originalCV: null,
      originalScore: null,
      originalFilePreviews: [],
      previewMode: "live",
      activeQuickFixId: null,
      hasHydrated: false,
      revision: 0,
      activeSection: "personalInfo",
      openSections: {
        personalInfo: true,
        summary: true,
        experience: true,
        organization: false,
        projects: false,
        education: false,
        skills: false,
        certifications: false,
      },

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setPreviewMode: (previewMode) => set({ previewMode }),
      setActiveSection: (activeSection) =>
        set((state) => ({
          activeSection,
          openSections: { ...state.openSections, [activeSection]: true },
        })),
      toggleSectionOpen: (section) =>
        set((state) => ({
          openSections: {
            ...state.openSections,
            [section]: !state.openSections[section],
          },
        })),
      setAllSectionsOpen: (open) =>
        set({
          openSections: {
            personalInfo: open,
            summary: open,
            experience: open,
            organization: open,
            projects: open,
            education: open,
            skills: open,
            certifications: open,
          },
        }),

      openQuickFix: (checkId, targetSection) =>
        set((state) => ({
          activeQuickFixId: checkId,
          activeSection: targetSection,
          openSections: {
            ...state.openSections,
            [targetSection]: true,
          },
        })),

      dismissQuickFix: () => set({ activeQuickFixId: null }),

      captureOriginalSnapshot: () =>
        set((state) => {
          const snap = cloneCV(state.cv);
          return {
            originalCV: snap,
            originalScore: evaluateATSScore(snap).score,
            originalFilePreviews: [],
          };
        }),

      updatePersonalInfo: (info) =>
        set((state) => ({
          cv: {
            ...state.cv,
            personalInfo: { ...state.cv.personalInfo, ...info },
          },
        })),

      updateSummary: (summary) =>
        set((state) => ({
          cv: { ...state.cv, summary },
        })),

      setTemplate: (template) =>
        set((state) => ({
          cv: { ...state.cv, template },
        })),

      reorderSections: (nextOrder) =>
        set((state) => ({
          cv: { ...state.cv, sectionOrder: normalizeSectionOrder(nextOrder) },
        })),

      toggleSectionVisibility: (section) =>
        set((state) => {
          const hidden = state.cv.hiddenSections;
          const nextHidden = hidden.includes(section)
            ? hidden.filter((s) => s !== section)
            : [...hidden, section];
          return { cv: { ...state.cv, hiddenSections: nextHidden } };
        }),

      addExperience: () =>
        set((state) => ({
          cv: {
            ...state.cv,
            experience: [
              ...state.cv.experience,
              {
                id: createId("exp"),
                company: "",
                role: "",
                location: "",
                startDate: "",
                endDate: "",
                highlights: [""],
              },
            ],
          },
        })),

      updateExperience: (id, patch) =>
        set((state) => ({
          cv: {
            ...state.cv,
            experience: state.cv.experience.map((item) =>
              item.id === id ? { ...item, ...patch } : item
            ),
          },
        })),

      removeExperience: (id) =>
        set((state) => ({
          cv: {
            ...state.cv,
            experience: state.cv.experience.filter((item) => item.id !== id),
          },
        })),

      addExperienceHighlight: (id, initialText = "") =>
        set((state) => ({
          cv: {
            ...state.cv,
            experience: state.cv.experience.map((item) =>
              item.id === id
                ? { ...item, highlights: [...item.highlights, initialText] }
                : item
            ),
          },
        })),

      updateExperienceHighlight: (id, index, value) =>
        set((state) => ({
          cv: {
            ...state.cv,
            experience: state.cv.experience.map((item) =>
              item.id === id
                ? {
                    ...item,
                    highlights: item.highlights.map((bullet, idx) =>
                      idx === index ? value : bullet
                    ),
                  }
                : item
            ),
          },
        })),

      removeExperienceHighlight: (id, index) =>
        set((state) => ({
          cv: {
            ...state.cv,
            experience: state.cv.experience.map((item) => {
              if (item.id !== id) return item;
              const next = item.highlights.filter((_, idx) => idx !== index);
              return {
                ...item,
                highlights: next.length > 0 ? next : [""],
              };
            }),
          },
        })),

      addOrganization: () =>
        set((state) => ({
          cv: {
            ...state.cv,
            organization: [
              ...(state.cv.organization ?? []),
              {
                id: createId("org"),
                company: "",
                role: "",
                location: "",
                startDate: "",
                endDate: "",
                highlights: [""],
              },
            ],
          },
        })),

      updateOrganization: (id, patch) =>
        set((state) => ({
          cv: {
            ...state.cv,
            organization: (state.cv.organization ?? []).map((item) =>
              item.id === id ? { ...item, ...patch } : item
            ),
          },
        })),

      removeOrganization: (id) =>
        set((state) => ({
          cv: {
            ...state.cv,
            organization: (state.cv.organization ?? []).filter(
              (item) => item.id !== id
            ),
          },
        })),

      addOrganizationHighlight: (id, initialText = "") =>
        set((state) => ({
          cv: {
            ...state.cv,
            organization: (state.cv.organization ?? []).map((item) =>
              item.id === id
                ? { ...item, highlights: [...item.highlights, initialText] }
                : item
            ),
          },
        })),

      updateOrganizationHighlight: (id, index, value) =>
        set((state) => ({
          cv: {
            ...state.cv,
            organization: (state.cv.organization ?? []).map((item) =>
              item.id === id
                ? {
                    ...item,
                    highlights: item.highlights.map((bullet, idx) =>
                      idx === index ? value : bullet
                    ),
                  }
                : item
            ),
          },
        })),

      removeOrganizationHighlight: (id, index) =>
        set((state) => ({
          cv: {
            ...state.cv,
            organization: (state.cv.organization ?? []).map((item) => {
              if (item.id !== id) return item;
              const next = item.highlights.filter((_, idx) => idx !== index);
              return {
                ...item,
                highlights: next.length > 0 ? next : [""],
              };
            }),
          },
        })),

      addProject: () =>
        set((state) => ({
          cv: {
            ...state.cv,
            projects: [
              ...state.cv.projects,
              {
                id: createId("proj"),
                name: "",
                techStack: "",
                link: "",
                highlights: [""],
              },
            ],
          },
        })),

      updateProject: (id, patch) =>
        set((state) => ({
          cv: {
            ...state.cv,
            projects: state.cv.projects.map((item) =>
              item.id === id ? { ...item, ...patch } : item
            ),
          },
        })),

      removeProject: (id) =>
        set((state) => ({
          cv: {
            ...state.cv,
            projects: state.cv.projects.filter((item) => item.id !== id),
          },
        })),

      addProjectHighlight: (id, initialText = "") =>
        set((state) => ({
          cv: {
            ...state.cv,
            projects: state.cv.projects.map((item) =>
              item.id === id
                ? { ...item, highlights: [...item.highlights, initialText] }
                : item
            ),
          },
        })),

      updateProjectHighlight: (id, index, value) =>
        set((state) => ({
          cv: {
            ...state.cv,
            projects: state.cv.projects.map((item) =>
              item.id === id
                ? {
                    ...item,
                    highlights: item.highlights.map((bullet, idx) =>
                      idx === index ? value : bullet
                    ),
                  }
                : item
            ),
          },
        })),

      removeProjectHighlight: (id, index) =>
        set((state) => ({
          cv: {
            ...state.cv,
            projects: state.cv.projects.map((item) => {
              if (item.id !== id) return item;
              const next = item.highlights.filter((_, idx) => idx !== index);
              return {
                ...item,
                highlights: next.length > 0 ? next : [""],
              };
            }),
          },
        })),

      addEducation: () =>
        set((state) => ({
          cv: {
            ...state.cv,
            education: [
              ...state.cv.education,
              {
                id: createId("edu"),
                institution: "",
                degree: "",
                location: "",
                period: "",
                gpa: "",
              },
            ],
          },
        })),

      updateEducation: (id, patch) =>
        set((state) => ({
          cv: {
            ...state.cv,
            education: state.cv.education.map((item) =>
              item.id === id ? { ...item, ...patch } : item
            ),
          },
        })),

      removeEducation: (id) =>
        set((state) => ({
          cv: {
            ...state.cv,
            education: state.cv.education.filter((item) => item.id !== id),
          },
        })),

      addSkillGroup: (initialCategory = "", initialItems = "") =>
        set((state) => ({
          cv: {
            ...state.cv,
            skills: [
              ...state.cv.skills,
              {
                id: createId("skill"),
                category: initialCategory,
                items: initialItems,
              },
            ],
          },
        })),

      updateSkillGroup: (id, patch) =>
        set((state) => ({
          cv: {
            ...state.cv,
            skills: state.cv.skills.map((item) =>
              item.id === id ? { ...item, ...patch } : item
            ),
          },
        })),

      removeSkillGroup: (id) =>
        set((state) => ({
          cv: {
            ...state.cv,
            skills: state.cv.skills.filter((item) => item.id !== id),
          },
        })),

      addCertification: () =>
        set((state) => ({
          cv: {
            ...state.cv,
            certifications: [
              ...(state.cv.certifications ?? []),
              {
                id: createId("cert"),
                name: "",
                issuer: "",
                date: "",
                url: "",
              },
            ],
          },
        })),

      updateCertification: (id, patch) =>
        set((state) => ({
          cv: {
            ...state.cv,
            certifications: (state.cv.certifications ?? []).map((item) =>
              item.id === id ? { ...item, ...patch } : item
            ),
          },
        })),

      removeCertification: (id) =>
        set((state) => ({
          cv: {
            ...state.cv,
            certifications: (state.cv.certifications ?? []).filter(
              (item) => item.id !== id
            ),
          },
        })),

      applyImportedCV: (parsed, originalFilePreviews = []) =>
        set((state) => {
          const nextPersonal: PersonalInfo = {
            fullName: parsed.personalInfo?.fullName ?? "",
            headline: parsed.personalInfo?.headline ?? "",
            email: parsed.personalInfo?.email ?? "",
            phone: parsed.personalInfo?.phone ?? "",
            location: parsed.personalInfo?.location ?? "",
            linkedinUrl: parsed.personalInfo?.linkedinUrl ?? "",
            githubUrl: parsed.personalInfo?.githubUrl ?? "",
            portfolioUrl: parsed.personalInfo?.portfolioUrl ?? "",
          };

          const nextCV: CVData = {
            personalInfo: nextPersonal,
            summary: parsed.summary ?? "",
            experience: parsed.experience ?? [],
            organization: parsed.organization ?? [],
            projects: parsed.projects ?? [],
            education: parsed.education ?? [],
            skills: parsed.skills ?? [],
            certifications: parsed.certifications ?? [],
            sectionOrder: normalizeSectionOrder(state.cv.sectionOrder),
            hiddenSections: [],
            template: state.cv.template,
          };

          const initialSnapshot = cloneCV(nextCV);
          const initialScore = evaluateATSScore(initialSnapshot).score;

          return {
            cv: nextCV,
            originalCV: initialSnapshot,
            originalScore: initialScore,
            originalFilePreviews,
            activeQuickFixId: null,
            openSections: {
              ...state.openSections,
              personalInfo: true,
              summary: true,
              experience: (parsed.experience?.length ?? 0) > 0,
              organization: (parsed.organization?.length ?? 0) > 0,
              projects: (parsed.projects?.length ?? 0) > 0,
              education: (parsed.education?.length ?? 0) > 0,
              skills: (parsed.skills?.length ?? 0) > 0,
              certifications: (parsed.certifications?.length ?? 0) > 0,
            },
            revision: state.revision + 1,
          };
        }),

      importFullCV: (data) =>
        set((state) => {
          const normalized = cloneCV(data);
          normalized.sectionOrder = normalizeSectionOrder(normalized.sectionOrder);
          normalized.organization = normalized.organization ?? [];
          normalized.certifications = normalized.certifications ?? [];
          return {
            cv: normalized,
            originalCV: null,
            originalScore: null,
            originalFilePreviews: [],
            activeQuickFixId: null,
            revision: state.revision + 1,
          };
        }),

      resetDemo: () =>
        set((state) => ({
          cv: cloneCV(SEED_CV_OPTIMAL),
          originalCV: null,
          originalScore: null,
          originalFilePreviews: [],
          previewMode: "live",
          activeQuickFixId: null,
          revision: state.revision + 1,
        })),

      loadMessyDemo: () =>
        set((state) => {
          const messy = cloneCV(SEED_CV_NEEDS_FIX);
          const messyScore = evaluateATSScore(messy).score;
          return {
            cv: messy,
            originalCV: cloneCV(messy),
            originalScore: messyScore,
            originalFilePreviews: [],
            activeQuickFixId: null,
            revision: state.revision + 1,
          };
        }),
    }),
    {
      name: "atscraft-cv-storage",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        cv: state.cv,
        originalCV: state.originalCV,
        originalScore: state.originalScore,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.cv.sectionOrder = normalizeSectionOrder(state.cv.sectionOrder);
          state.cv.organization = state.cv.organization ?? [];
          state.cv.certifications = state.cv.certifications ?? [];
          state.setHasHydrated(true);
          state.revision += 1;
        }
      },
    }
  )
);

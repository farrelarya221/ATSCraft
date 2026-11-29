import { z } from "zod";
import type { CVData, SectionId } from "@/types/cv";

export { cn } from "cn";

export const ALL_SECTION_IDS: SectionId[] = [
  "summary",
  "experience",
  "organization",
  "projects",
  "education",
  "skills",
  "certifications",
];

export function createId(prefix = "id"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function normalizeUrl(url?: string): string {
  const trimmed = (url ?? "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function formatDisplayUrl(url?: string): string {
  const trimmed = (url ?? "").trim();
  if (!trimmed) return "";
  return trimmed
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/+$/, "");
}

export function isValidUrlOrEmpty(value?: string): boolean {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return true;
  try {
    const candidate = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(candidate);
    return Boolean(parsed.hostname && parsed.hostname.includes("."));
  } catch {
    return false;
  }
}

export const personalInfoSchema = z.object({
  fullName: z.string().trim().min(2, "Nama lengkap minimal 2 karakter"),
  headline: z.string().trim().min(2, "Headline/role wajib diisi"),
  email: z.string().trim().email("Format email tidak valid"),
  phone: z.string().trim().min(8, "Nomor telepon minimal 8 karakter"),
  location: z.string().trim().min(2, "Lokasi wajib diisi"),
  linkedinUrl: z
    .string()
    .trim()
    .optional()
    .refine(isValidUrlOrEmpty, "URL LinkedIn tidak valid"),
  githubUrl: z
    .string()
    .trim()
    .optional()
    .refine(isValidUrlOrEmpty, "URL GitHub tidak valid"),
  portfolioUrl: z
    .string()
    .trim()
    .optional()
    .refine(isValidUrlOrEmpty, "URL Portfolio tidak valid"),
});

const sectionIdEnum = z.enum([
  "summary",
  "experience",
  "organization",
  "projects",
  "education",
  "skills",
  "certifications",
]);

const experienceItemSchema = z.object({
  id: z.string(),
  company: z.string(),
  role: z.string(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  highlights: z.array(z.string()),
});

export const cvDataSchema = z.object({
  personalInfo: z.object({
    fullName: z.string(),
    headline: z.string(),
    email: z.string(),
    phone: z.string(),
    location: z.string(),
    linkedinUrl: z.string().optional(),
    githubUrl: z.string().optional(),
    portfolioUrl: z.string().optional(),
  }),
  summary: z.string(),
  experience: z.array(experienceItemSchema),
  organization: z.array(experienceItemSchema).optional(),
  projects: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      techStack: z.string(),
      link: z.string().optional(),
      highlights: z.array(z.string()),
    })
  ),
  education: z.array(
    z.object({
      id: z.string(),
      institution: z.string(),
      degree: z.string(),
      location: z.string(),
      period: z.string(),
      gpa: z.string().optional(),
    })
  ),
  skills: z.array(
    z.object({
      id: z.string(),
      category: z.string(),
      items: z.string(),
    })
  ),
  certifications: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        issuer: z.string(),
        date: z.string(),
        url: z.string().optional(),
      })
    )
    .optional(),
  sectionOrder: z.array(sectionIdEnum).min(1),
  hiddenSections: z.array(sectionIdEnum),
  template: z.enum(["classic", "modern"]),
});

export function parseCVJsonImport(
  rawJson: string
): { ok: true; data: CVData } | { ok: false; error: string } {
  try {
    const parsedJson: unknown = JSON.parse(rawJson);
    const result = cvDataSchema.safeParse(parsedJson);
    if (!result.success) {
      const firstIssue = result.error.issues[0];
      const path = firstIssue?.path?.join(".") || "root";
      return {
        ok: false,
        error: `Struktur JSON tidak sesuai (${path}: ${firstIssue?.message ?? "invalid"})`,
      };
    }

    const validData = result.data;
    const uniqueOrder = Array.from(new Set(validData.sectionOrder));
    for (const sec of ALL_SECTION_IDS) {
      if (!uniqueOrder.includes(sec)) {
        uniqueOrder.push(sec);
      }
    }

    return {
      ok: true,
      data: {
        ...validData,
        organization: validData.organization ?? [],
        certifications: validData.certifications ?? [],
        sectionOrder: uniqueOrder,
      },
    };
  } catch {
    return {
      ok: false,
      error: "File bukan JSON yang valid. Pastikan format file benar.",
    };
  }
}

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

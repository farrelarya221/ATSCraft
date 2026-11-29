export type SectionId =
  | "summary"
  | "experience"
  | "organization"
  | "projects"
  | "education"
  | "skills"
  | "certifications";

export type TemplateId = "classic" | "modern";

export interface PersonalInfo {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  highlights: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  techStack: string;
  link?: string;
  highlights: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  location: string;
  period: string;
  gpa?: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  url?: string;
}

export interface CVData {
  personalInfo: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  organization?: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  skills: SkillGroup[];
  certifications?: CertificationItem[];
  sectionOrder: SectionId[];
  hiddenSections: SectionId[];
  template: TemplateId;
}

export type ATSCheckId =
  | "contact"
  | "links"
  | "summary"
  | "entries"
  | "metrics"
  | "skills";

export interface ATSCheckItem {
  id: ATSCheckId;
  label: string;
  passed: boolean;
  tip: string;
  weight: number;
  targetSection: SectionId | "personalInfo";
}

export interface ATSScoreResult {
  score: number;
  level: "needs_work" | "good" | "excellent";
  checks: ATSCheckItem[];
}

export interface ExtractedLineHint {
  text: string;
  fontSize: number;
  isLikelyHeading: boolean;
  pageIndex: number;
}

export interface ParsedCVResult {
  rawText: string;
  sourceType: "pdf" | "image";
  originalFilePreviews: string[];
  parsed: Partial<CVData>;
  warnings: string[];
}

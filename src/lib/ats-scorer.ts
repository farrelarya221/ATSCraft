import { countWords, isValidUrlOrEmpty } from "@/lib/utils";
import type {
  ATSCheckId,
  ATSCheckItem,
  ATSScoreResult,
  CVData,
} from "@/types/cv";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const METRIC_REGEX =
  /\d+%|\d+\+|\d+x|\d+\s?(ms|detik|menit|pengguna|users|proyek|komponen|fitur|klien|clients)/i;

export function hasMeasurableMetric(text: string): boolean {
  return METRIC_REGEX.test(text);
}

export interface QuickFixGuide {
  title: string;
  formula: string;
  examples: Array<{ label: string; text: string }>;
  canInsertBullet?: boolean;
}

export const ATS_QUICK_FIX_TEMPLATES: Record<ATSCheckId, QuickFixGuide> = {
  contact: {
    title: "Lengkapi Header Kontak ATS",
    formula:
      "Nama Lengkap • Headline Spesifik • Email Profesional • No. HP Aktif • Kota, Negara",
    examples: [
      {
        label: "Format Lokasi & Kontak",
        text: "Jakarta Selatan, Indonesia",
      },
      {
        label: "Format Nomor Telepon",
        text: "+62 812-8490-3312",
      },
    ],
  },
  links: {
    title: "Tambahkan Tautan Profesional",
    formula:
      "Minimal sertakan URL LinkedIn atau GitHub/Portfolio yang aktif dan mudah diklik.",
    examples: [
      {
        label: "LinkedIn",
        text: "https://linkedin.com/in/nama-anda",
      },
      {
        label: "GitHub",
        text: "https://github.com/username",
      },
      {
        label: "Portfolio",
        text: "https://namadomain.dev",
      },
    ],
  },
  summary: {
    title: "Formula Ringkasan 25–75 Kata",
    formula:
      "[Role & Spesialisasi] + [2–3 Tech Stack Inti] + [1 Pencapaian Terukur] + [Cara Kerja / Nilai Bisnis]",
    examples: [
      {
        label: "Template Frontend Developer (42 kata)",
        text: "Frontend Developer dengan fokus pada pembangunan antarmuka web cepat dan aksesibel menggunakan React, Next.js, dan TypeScript. Berpengalaman memangkas waktu muat halaman hingga 35% lewat optimasi rendering, serta terbiasa menerapkan sistem desain modular dan validasi formulir yang rapi.",
      },
    ],
  },
  entries: {
    title: "Struktur Pengalaman & Proyek (Min. 2 entri × 2 poin)",
    formula:
      "[Action Verb] + [Fitur/Produk yang Dibangun] + [Stack/Metode] + [Hasil Terukur]",
    canInsertBullet: true,
    examples: [
      {
        label: "Contoh Pengalaman UI/Frontend",
        text: "Merancang 15+ komponen UI modular berbasis React dan TypeScript yang dipakai lintas 4 modul dashboard internal.",
      },
      {
        label: "Contoh Proyek Portofolio",
        text: "Membangun aplikasi web responsif dengan Next.js dan validasi Zod yang memangkas error input formulir hingga 40%.",
      },
    ],
  },
  metrics: {
    title: "Formula Bullet Point Terukur",
    formula:
      "Action Verb + Konteks Teknis + Metrik Terukur (%, ms, 2x, jumlah pengguna/komponen)",
    canInsertBullet: true,
    examples: [
      {
        label: "Optimasi Performa",
        text: "Mengoptimalkan code-splitting dan lazy-loading gambar sehingga memangkas waktu muat LCP sebesar 38% (dari 2.9s ke 1.8s).",
      },
      {
        label: "Skala & Kualitas Kode",
        text: "Mengembangkan 20+ komponen antarmuka aksesibel yang digunakan oleh 500+ pengguna aktif mingguan dengan skor Lighthouse 96.",
      },
      {
        label: "Efisiensi Tim / Proses",
        text: "Mengotomatiskan alur pengujian komponen dan validasi form sehingga mempercepat siklus rilis mingguan hingga 2x.",
      },
    ],
  },
  skills: {
    title: "Kategorikan Skill untuk Pemindaian ATS",
    formula:
      "Pisahkan minimal menjadi 2–3 kategori jelas (Languages, Frameworks & UI, Tools) dengan 6+ skill total.",
    examples: [
      {
        label: "Kategori 1 — Languages",
        text: "TypeScript, JavaScript (ES2024), HTML5, CSS3, SQL",
      },
      {
        label: "Kategori 2 — Frameworks & UI",
        text: "React, Next.js, Tailwind CSS, Zustand, React Hook Form",
      },
      {
        label: "Kategori 3 — Tools",
        text: "Git, Figma, Vitest, Chrome DevTools, ESLint",
      },
    ],
  },
};

export function evaluateATSScore(cv: CVData): ATSScoreResult {
  const {
    personalInfo,
    summary,
    experience,
    organization = [],
    projects,
    skills,
  } = cv;

  // 1. Kontak Lengkap (15 poin)
  const phoneDigits = personalInfo.phone.replace(/\D/g, "");
  const hasContact =
    personalInfo.fullName.trim().length >= 2 &&
    EMAIL_REGEX.test(personalInfo.email.trim()) &&
    phoneDigits.length >= 8 &&
    personalInfo.location.trim().length >= 2;

  // 2. Tautan Profesional (15 poin)
  const links = [
    personalInfo.linkedinUrl,
    personalInfo.githubUrl,
    personalInfo.portfolioUrl,
  ]
    .map((v) => (v ?? "").trim())
    .filter(Boolean);
  const hasValidLink = links.some((url) => isValidUrlOrEmpty(url));

  // 3. Ringkasan Efektif (15 poin)
  const summaryWords = countWords(summary);
  const hasEffectiveSummary = summaryWords >= 25 && summaryWords <= 75;

  // 4. Pengalaman / Organisasi / Proyek Terisi (20 poin)
  const filledItems = [
    ...experience.filter(
      (item) => item.company.trim() || item.role.trim()
    ),
    ...organization.filter(
      (item) => item.company.trim() || item.role.trim()
    ),
    ...projects.filter((item) => item.name.trim()),
  ];
  const qualifyingItems = filledItems.filter(
    (item) =>
      item.highlights.filter((bullet) => bullet.trim().length > 0).length >= 2
  );
  const hasStructuredEntries =
    filledItems.length >= 2 && qualifyingItems.length >= 2;

  // 5. Dampak Terukur / Angka (20 poin)
  const allBullets = [
    ...experience.flatMap((item) => item.highlights),
    ...organization.flatMap((item) => item.highlights),
    ...projects.flatMap((item) => item.highlights),
  ].filter((bullet) => bullet.trim().length > 0);
  const metricBullets = allBullets.filter((bullet) =>
    hasMeasurableMetric(bullet)
  );
  const hasImpactMetrics = metricBullets.length >= 2;

  // 6. Keahlian Terkategori (15 poin)
  const validGroups = skills.filter(
    (group) => group.category.trim().length > 0 && group.items.trim().length > 0
  );
  const totalSkillTokens = validGroups.flatMap((group) =>
    group.items
      .split(",")
      .map((token) => token.trim())
      .filter(Boolean)
  ).length;
  const hasCategorizedSkills =
    validGroups.length >= 2 && totalSkillTokens >= 6;

  const checks: ATSCheckItem[] = [
    {
      id: "contact",
      label: "Kontak & Identitas Lengkap",
      passed: hasContact,
      weight: 15,
      targetSection: "personalInfo",
      tip: hasContact
        ? "Nama, email valid, nomor telepon, dan lokasi sudah terisi rapi."
        : "Pastikan nama lengkap, email valid, nomor telepon aktif (min. 8 digit), dan kota domisili terisi.",
    },
    {
      id: "links",
      label: "Tautan Profesional (LinkedIn / GitHub / Portfolio)",
      passed: hasValidLink,
      weight: 15,
      targetSection: "personalInfo",
      tip: hasValidLink
        ? "Tautan profesional valid terdeteksi dan mudah dipindai rekruter."
        : "Tambahkan minimal satu tautan valid ke LinkedIn, GitHub, atau Portfolio web Anda.",
    },
    {
      id: "summary",
      label: "Ringkasan Profesional Ideal (25–75 kata)",
      passed: hasEffectiveSummary,
      weight: 15,
      targetSection: "summary",
      tip: hasEffectiveSummary
        ? `Panjang ringkasan ideal (${summaryWords} kata), padat dan langsung ke nilai jual utama.`
        : `Saat ini ${summaryWords} kata. Rekomendasi ATS adalah 25–75 kata berisi spesialisasi, stack inti, dan pencapaian.`,
    },
    {
      id: "entries",
      label: "Pengalaman / Proyek Terstruktur (Min. 2 entri × 2 poin)",
      passed: hasStructuredEntries,
      weight: 20,
      targetSection: "experience",
      tip: hasStructuredEntries
        ? `${qualifyingItems.length} entri memiliki minimal 2 poin pencapaian yang jelas.`
        : "Isi minimal 2 entri (gabungan Pengalaman, Organisasi & Proyek) yang masing-masing memiliki minimal 2 poin bullet.",
    },
    {
      id: "metrics",
      label: "Dampak Terukur & Metrik Angka (Min. 2 poin)",
      passed: hasImpactMetrics,
      weight: 20,
      targetSection: "experience",
      tip: hasImpactMetrics
        ? `${metricBullets.length} poin pencapaian sudah menyertakan metrik angka terukur.`
        : `Baru ${metricBullets.length} poin yang mengandung angka/metrik. Tambahkan angka seperti %, 2x, 150ms, atau 500+ pengguna.`,
    },
    {
      id: "skills",
      label: "Keahlian Terkategori (Min. 2 kategori & 6 skill)",
      passed: hasCategorizedSkills,
      weight: 15,
      targetSection: "skills",
      tip: hasCategorizedSkills
        ? `${validGroups.length} kategori dengan ${totalSkillTokens} skill terdeteksi.`
        : `Saat ini ${validGroups.length} kategori (${totalSkillTokens} skill). Pisahkan keahlian menjadi minimal 2 kategori (mis. Languages & Frameworks) dengan total 6+ skill.`,
    },
  ];

  const score = checks.reduce(
    (acc, check) => acc + (check.passed ? check.weight : 0),
    0
  );

  const level: ATSScoreResult["level"] =
    score >= 80 ? "excellent" : score >= 60 ? "good" : "needs_work";

  return { score, level, checks };
}

export interface CVComparisonSummary {
  originalScore: number;
  currentScore: number;
  delta: number;
  improvements: string[];
  remainingGaps: number;
}

export function compareCVImprovements(
  originalCV: CVData,
  currentCV: CVData
): CVComparisonSummary {
  const before = evaluateATSScore(originalCV);
  const after = evaluateATSScore(currentCV);
  const delta = after.score - before.score;

  const improvements: string[] = [];

  const checkLabelMap: Record<ATSCheckId, string> = {
    contact: "Info kontak & domisili dilengkapi sesuai standar header ATS",
    links: "Tautan profesional (LinkedIn / GitHub / Portfolio) ditambahkan",
    summary: `Ringkasan profesional dioptimalkan (${countWords(originalCV.summary)} → ${countWords(currentCV.summary)} kata)`,
    entries: "Struktur pengalaman & proyek memenuhi minimal 2 entri terperinci",
    metrics: "Poin pencapaian kini dilengkapi metrik dampak terukur",
    skills: `Keahlian dikelompokkan rapi (${originalCV.skills.length} → ${currentCV.skills.length} kategori)`,
  };

  for (const afterCheck of after.checks) {
    const beforeCheck = before.checks.find((c) => c.id === afterCheck.id);
    if (afterCheck.passed && beforeCheck && !beforeCheck.passed) {
      improvements.push(checkLabelMap[afterCheck.id]);
    }
  }

  const beforeMetricCount = [
    ...originalCV.experience.flatMap((i) => i.highlights),
    ...(originalCV.organization ?? []).flatMap((i) => i.highlights),
    ...originalCV.projects.flatMap((i) => i.highlights),
  ].filter((b) => b.trim() && hasMeasurableMetric(b)).length;

  const afterMetricCount = [
    ...currentCV.experience.flatMap((i) => i.highlights),
    ...(currentCV.organization ?? []).flatMap((i) => i.highlights),
    ...currentCV.projects.flatMap((i) => i.highlights),
  ].filter((b) => b.trim() && hasMeasurableMetric(b)).length;

  if (
    afterMetricCount > beforeMetricCount &&
    !improvements.some((msg) => msg.includes("metrik"))
  ) {
    improvements.push(
      `Jumlah metrik terukur meningkat (${beforeMetricCount} → ${afterMetricCount} poin)`
    );
  }

  if (
    originalCV.summary.trim() !== currentCV.summary.trim() &&
    !improvements.some((msg) => msg.includes("Ringkasan"))
  ) {
    improvements.push(
      `Ringkasan diperbarui (${countWords(originalCV.summary)} → ${countWords(currentCV.summary)} kata)`
    );
  }

  if (originalCV.template !== currentCV.template) {
    improvements.push(
      `Template diselaraskan ke ${currentCV.template === "classic" ? "Classic ATS (Serif)" : "Modern Minimal ATS"}`
    );
  }

  if (
    JSON.stringify(originalCV.sectionOrder) !==
    JSON.stringify(currentCV.sectionOrder)
  ) {
    improvements.push("Urutan prioritas seksi CV disesuaikan");
  }

  if (improvements.length === 0 && delta === 0) {
    improvements.push(
      "Struktur disederhanakan ke format 1 kolom ATS A4 — mulai edit di kiri untuk menaikkan skor."
    );
  }

  const remainingGaps = after.checks.filter((c) => !c.passed).length;

  return {
    originalScore: before.score,
    currentScore: after.score,
    delta,
    improvements,
    remainingGaps,
  };
}

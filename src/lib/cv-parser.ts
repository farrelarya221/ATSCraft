import { createId, normalizeUrl } from "@/lib/utils";
import type {
  CertificationItem,
  CVData,
  EducationItem,
  ExperienceItem,
  ExtractedLineHint,
  ParsedCVResult,
  ProjectItem,
  SectionId,
  SkillGroup,
} from "@/types/cv";

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const LINKEDIN_REGEX =
  /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_%-]+/i;
const GITHUB_REGEX =
  /(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_.-]+)?/i;
const URL_REGEX =
  /(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?:\/[^\s,;|)]*)?/gi;
const PHONE_CANDIDATE_REGEX =
  /(?:\+?62|0)\s*8[\d\s\-().]{7,15}\d|(?:\+?\d[\d\s\-().]{7,18}\d)/g;

const CLOUD_OR_SOCIAL_DOMAINS = [
  "drive.google.com",
  "docs.google.com",
  "dropbox.com",
  "onedrive.live.com",
  "1drv.ms",
  "box.com",
  "icloud.com",
  "linkedin.com",
  "github.com",
  "canva.com",
  "instagram.com",
  "facebook.com",
  "twitter.com",
  "x.com",
  "tiktok.com",
  "wa.me",
  "youtube.com",
  "youtu.be",
];

const LOCATION_PATTERN =
  /(?:(?:Kab(?:upaten)?\.?|Kota)\s+[A-Za-z]+(?:\s+[A-Za-z]+)?(?:\s*,\s*(?:DI\s+)?[A-Za-z]+(?:\s+[A-Za-z]+)?)?|\b(?:DI\s+)?(?:Jakarta(?:\s+(?:Selatan|Pusat|Barat|Timur|Utara))?|Bandung|Surabaya|Yogyakarta|Jogja|Sleman|Bantul|Semarang|Medan|Malang|Bekasi|Tangerang(?:\s+Selatan)?|Depok|Bogor|Denpasar|Bali|Makassar|Palembang|Solo|Surakarta|Batam|Singapore|Remote|Indonesia)\b(?:\s*,\s*(?:Indonesia|DIY|DI\s+Yogyakarta|Jawa\s+(?:Barat|Tengah|Timur)))?)/i;

const MONTH_TOKEN =
  "(?:jan(?:uari|uary)?|feb(?:ruari|ruary)?|mar(?:et|ch)?|apr(?:il)?|mei|may|jun(?:i|e)?|jul(?:i|y)?|agu(?:stus)?|aug(?:ust)?|sep(?:tember)?|okt(?:ober)?|oct(?:ober)?|nov(?:ember)?|des(?:ember)?|dec(?:ember)?)";

const DATE_RANGE_REGEX = new RegExp(
  `(${MONTH_TOKEN}\\s+\\d{4}|\\d{4})\\s*(?:[-–—]|to|s\\/d|hingga)\\s*(${MONTH_TOKEN}\\s+\\d{4}|\\d{4}|present|sekarang|now|current|kini)`,
  "i"
);

const SINGLE_MONTH_YEAR_REGEX = new RegExp(
  `\\b(${MONTH_TOKEN}\\s+\\d{4})\\b`,
  "i"
);

const SECTION_PATTERNS: Array<{ id: SectionId; regex: RegExp }> = [
  {
    id: "summary",
    regex:
      /^(?:tentang\s+saya|ringkasan(?:\s+profesional|\s+diri)?|profil(?:\s+singkat)?|summary|professional\s+summary|about(?:\s+me)?|profile|objective)$/i,
  },
  {
    id: "organization",
    // Check organization BEFORE experience so "PENGALAMAN ORGANISASI" never matches "experience"
    regex:
      /^(?:pengalaman\s+organisasi(?:\s*[&dan]+\s*kepanitiaan)?|organisasi|kepanitiaan|pengalaman\s+kepanitiaan|organizational\s+experience|organizations?|volunteer(?:ing)?)$/i,
  },
  {
    id: "experience",
    regex:
      /^(?:pengalaman\s+kerja|pengalaman|riwayat\s+pekerjaan|work\s+experience|professional\s+experience|relevant\s+experience|experience)$/i,
  },
  {
    id: "education",
    regex:
      /^(?:pendidikan|riwayat\s+pendidikan|latar\s+belakang\s+pendidikan|education|educational\s+background|academic(?:\s+background)?)$/i,
  },
  {
    id: "projects",
    regex:
      /^(?:proyek(?:\s+unggulan|\s+pribadi)?|projects?|key\s+projects|personal\s+projects|selected\s+projects|portofolio|portfolio)$/i,
  },
  {
    id: "skills",
    regex:
      /^(?:skills?|technical\s+skills|core\s+skills|keahlian|kemampuan|keterampilan)$/i,
  },
  {
    id: "certifications",
    regex:
      /^(?:sertifikat|sertifikasi|certifications?|certification|certificates?|certificate|licenses?(?:\s*[&dan]+\s*certifications?)?|lisensi)$/i,
  },
];

const ROLE_KEYWORDS_EXPERIENCE =
  /\b(driver|crew|intern|magang|staff|staf|developer|engineer|manager|admin|administrator|kasir|cashier|barista|kurir|courier|operator|designer|analyst|assistant|asisten|officer|lead|coordinator|koordinator|supervisor|freelance|waiter|waitress|sales|marketing|host|tutor|teacher|guru|technician|teknisi|pelayan|helper)\b/i;

const COMPANY_KEYWORDS =
  /\b(pt\.?|cv\.?|ud\.?|tbk|inc\.?|ltd\.?|corp\.?|studio|group|shopee|shopeefood|grab|gojek|tokopedia|warung|kafe|cafe|resto|toko|store|universitas|bank|karya|nusantara|digital|indonesia)\b/i;

const ROLE_KEYWORDS_ORGANIZATION =
  /\b(ketua|wakil|sekretaris|bendahara|koordinator|koor|staff|staf|anggota|member|head|lead|manager|divisi|dana\s+usaha|danus|logistik|floor\s+area|acara|humas|publikasi|dokumentasi|pdd|perlengkapan|konsumsi|keamanan|volunteer|panitia|mentor|asisten|supervisor)\b/i;

const ACTION_VERB_START =
  /^(?:meng[a-z]{2,}|meny[a-z]{2,}|mem[a-z]{2,}|men[a-z]{2,}|mel[a-z]{2,}|mer[a-z]{2,}|ber[a-z]{2,}|ter[a-z]{2,}|bertugas|membantu|bertanggung|menjadi|melakukan|mengikuti|responsible|managed|led|assisted|built|developed|created|handled|delivered|coordinated|supported|worked|operated|maintained|designed|organized)\b/i;

const TRAILING_CLAUSE_WORD =
  /\b(?:yang|dan|atau|serta|untuk|kepada|dengan|dalam|selama|sehingga|agar|dari|pada|the|and|with|for|to|of|in)$/i;

function detectSectionHeader(line: string): SectionId | null {
  const cleaned = line
    .replace(/^[\d.)\-*•▪|]+\s*/, "")
    .replace(/[:\-_|\s]+$/, "")
    .trim();

  if (!cleaned || cleaned.length > 44 || cleaned.endsWith(".")) return null;
  if (cleaned.split(/\s+/).length > 5) return null;

  for (const { id, regex } of SECTION_PATTERNS) {
    if (regex.test(cleaned)) {
      return id;
    }
  }
  return null;
}

function isPageNoiseLine(line: string): boolean {
  const t = line.trim();
  if (!t) return true;
  if (/^(?:page|hal(?:aman)?)\s+\d+(?:\s*(?:of|dari|\/)\s*\d+)?$/i.test(t)) {
    return true;
  }
  if (/^\d+\s*\/\s*\d+$/.test(t)) return true;
  if (/^\d{1,2}$/.test(t)) return true;
  return false;
}

function isBulletLine(line: string): boolean {
  return /^[•\-*▪◦‣–—]\s+/.test(line) || /^\d+[.)]\s+/.test(line);
}

function stripBulletPrefix(line: string): string {
  return line
    .replace(/^[•\-*▪◦‣–—]\s+/, "")
    .replace(/^\d+[.)]\s+/, "")
    .trim();
}

function extractPhone(text: string): string {
  const matches = text.match(PHONE_CANDIDATE_REGEX) ?? [];
  for (const raw of matches) {
    const cleaned = raw.trim();
    const digits = cleaned.replace(/\D/g, "");
    if (digits.length >= 9 && digits.length <= 15) {
      if (/^(19|20)\d{2}\s*[-–]\s*(19|20)\d{2}$/.test(cleaned)) {
        continue;
      }
      return cleaned;
    }
  }
  return "";
}

function isCloudOrSocialDomain(url: string): boolean {
  const lower = url.toLowerCase();
  return CLOUD_OR_SOCIAL_DOMAINS.some((domain) => lower.includes(domain));
}

function extractPortfolioUrl(
  headerText: string,
  email: string,
  linkedinUrl: string,
  githubUrl: string
): string {
  const withoutEmails = headerText.replace(
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    " "
  );
  const emailDomain = email.includes("@")
    ? email.split("@")[1].toLowerCase()
    : "";
  const matches = withoutEmails.match(URL_REGEX) ?? [];

  for (const candidate of matches) {
    const clean = candidate.replace(/[.,;)]+$/, "");
    const lower = clean.toLowerCase();
    if (isCloudOrSocialDomain(lower)) continue;
    if (emailDomain && lower === emailDomain) continue;
    if (!/\.(dev|io|me|app|com|id|net|org|co|tech|xyz|site)(\/|$)/i.test(lower)) {
      continue;
    }
    const normalized = normalizeUrl(clean);
    if (normalized !== linkedinUrl && normalized !== githubUrl) {
      return normalized;
    }
  }
  return "";
}

function isContactNoiseLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return true;
  if (isPageNoiseLine(trimmed)) return true;

  if (EMAIL_REGEX.test(trimmed)) return true;
  if (LINKEDIN_REGEX.test(trimmed) || GITHUB_REGEX.test(trimmed)) return true;

  // Phone-only or phone-dominated line
  const phone = extractPhone(trimmed);
  if (phone) {
    const withoutPhoneAndSymbols = trimmed
      .replace(phone, "")
      .replace(/[\s|+\-•(),.:;]/g, "");
    if (withoutPhoneAndSymbols.length <= 10) return true;
  }

  // Location-only line (e.g., "Kab. Sleman, Yogyakarta")
  const locMatch = trimmed.match(LOCATION_PATTERN);
  if (locMatch) {
    const remainder = trimmed
      .replace(locMatch[0], "")
      .replace(/[\s|+\-•(),.:;]/g, "");
    if (remainder.length <= 6) return true;
  }

  // Pure URL line
  const urlOnly = trimmed
    .replace(URL_REGEX, "")
    .replace(/[\s|+\-•(),.:;]/g, "");
  if (urlOnly.length === 0) return true;

  return false;
}

function cleanInlineContactArtifacts(text: string): string {
  return text
    .replace(EMAIL_REGEX, " ")
    .replace(LINKEDIN_REGEX, " ")
    .replace(GITHUB_REGEX, " ")
    .replace(PHONE_CANDIDATE_REGEX, (m) =>
      m.replace(/\D/g, "").length >= 9 ? " " : m
    )
    .replace(/\s+/g, " ")
    .replace(/^\s*[|•\-–]+\s*/, "")
    .replace(/\s*[|•\-–]+\s*$/, "")
    .trim();
}

function splitParagraphIntoBullets(paragraph: string): string[] {
  const cleaned = paragraph.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];

  // Protect abbreviations before splitting sentences
  const protectedText = cleaned
    .replace(/\b(PT|CV|UD|Kab|Kec|Kel|No|Dr|Ir|Prof|Mr|Ms|Mrs|e\.g|i\.e|dll|dsb|dkk|S\.Kom|S\.T|S\.E|S\.Pd|M\.Kom)\./gi, "$1__DOT__");

  const parts = protectedText
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"\u201C])/)
    .map((s) => s.replace(/__DOT__/g, ".").trim())
    .filter((s) => s.length > 0);

  return parts.length > 0 ? parts : [cleaned];
}

function isLikelyProseLine(line: string): boolean {
  const t = line.trim();
  if (!t) return false;
  if (isBulletLine(t)) return true;
  if (DATE_RANGE_REGEX.test(t)) return false;

  // Starts with lowercase (continuation of wrapped sentence)
  if (/^[a-z]/.test(t)) return true;

  const words = t.split(/\s+/).length;
  // Long sentences or ends with sentence period
  if (words >= 10 && !t.includes("|")) return true;
  if (t.endsWith(".") && words >= 4 && !/\b(PT|CV|UD|Tbk|Inc|Ltd)\.$/i.test(t)) {
    return true;
  }

  // Wrapped sentence ending on a conjunction/preposition (e.g. "... kepada", "... selama", "... menjaga")
  if (words >= 4 && !t.includes("|") && TRAILING_CLAUSE_WORD.test(t)) {
    return true;
  }

  // Starts with clear Indonesian/English action/description verb (exclude short 1-3 word titles like "Member BEM")
  if (
    words >= 5 &&
    !t.includes("|") &&
    ACTION_VERB_START.test(t) &&
    !/^(?:member|mentor|manager)\b/i.test(t)
  ) {
    return true;
  }

  return false;
}

function extractExplicitDates(text: string): {
  startDate: string;
  endDate: string;
  remainder: string;
} {
  const rangeMatch = text.match(DATE_RANGE_REGEX);
  if (rangeMatch) {
    return {
      startDate: rangeMatch[1].trim(),
      endDate: rangeMatch[2].trim(),
      remainder: text
        .replace(rangeMatch[0], "")
        .replace(/[()|•—–,\s]+$/, "")
        .trim(),
    };
  }

  const monthYearMatch = text.match(SINGLE_MONTH_YEAR_REGEX);
  if (monthYearMatch) {
    return {
      startDate: monthYearMatch[1].trim(),
      endDate: "",
      remainder: text
        .replace(monthYearMatch[0], "")
        .replace(/[()|•—–,\s]+$/, "")
        .trim(),
    };
  }

  return {
    startDate: "",
    endDate: "",
    remainder: text.trim(),
  };
}

function assignRoleAndCompany(
  parts: string[],
  mode: "experience" | "organization"
): { role: string; company: string } {
  const cleanParts = parts.map((p) => p.trim()).filter(Boolean);
  if (cleanParts.length === 0) return { role: "", company: "" };

  const roleRegex =
    mode === "organization"
      ? ROLE_KEYWORDS_ORGANIZATION
      : ROLE_KEYWORDS_EXPERIENCE;

  if (cleanParts.length === 1) {
    const single = cleanParts[0];
    // Try splitting "Role - Company" or "Role di Company" if hyphenated with spaces
    const dashParts = single
      .split(/\s+[-–—]\s+|\s+(?:di|at)\s+/i)
      .map((s) => s.trim())
      .filter(Boolean);
    if (dashParts.length >= 2) {
      return assignRoleAndCompany(dashParts, mode);
    }

    if (mode === "organization") {
      return { role: single, company: "" };
    }
    if (COMPANY_KEYWORDS.test(single) && !ROLE_KEYWORDS_EXPERIENCE.test(single)) {
      return { role: "", company: single };
    }
    return { role: single, company: "" };
  }

  const first = cleanParts[0];
  const second = cleanParts[1];
  const firstIsRole = roleRegex.test(first);
  const secondIsRole = roleRegex.test(second);
  const firstIsCompany = COMPANY_KEYWORDS.test(first);

  if (mode === "organization") {
    if (secondIsRole && !firstIsRole) {
      return { role: second, company: first };
    }
    return { role: first, company: second };
  }

  if (firstIsCompany && !firstIsRole) {
    return { role: second, company: first };
  }
  if (secondIsRole && !firstIsRole) {
    return { role: second, company: first };
  }
  return { role: first, company: second };
}

function parseWorkOrOrgLines(
  lines: string[],
  mode: "experience" | "organization"
): ExperienceItem[] {
  interface WorkingEntry {
    item: ExperienceItem;
    proseLines: string[];
    headerLineCount: number;
  }

  const entries: WorkingEntry[] = [];
  let current: WorkingEntry | null = null;
  let hadBlankLine = false;

  const flushProse = (entry: WorkingEntry | null) => {
    if (!entry || entry.proseLines.length === 0) return;
    const bullets = splitParagraphIntoBullets(entry.proseLines.join(" "));
    entry.item.highlights.push(...bullets);
    entry.proseLines = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      hadBlankLine = true;
      continue;
    }
    if (isPageNoiseLine(line)) continue;

    // 1. Explicit bullet line -> belongs to current entry
    if (isBulletLine(line)) {
      const bullet = stripBulletPrefix(line);
      if (!current) {
        current = {
          item: {
            id: createId(mode === "organization" ? "org" : "exp"),
            company: "",
            role: "",
            location: "",
            startDate: "",
            endDate: "",
            highlights: [],
          },
          proseLines: [],
          headerLineCount: 0,
        };
        entries.push(current);
      }
      flushProse(current);
      if (bullet) current.item.highlights.push(bullet);
      hadBlankLine = false;
      continue;
    }

    // 2. Prose sentence / paragraph description -> accumulate, NEVER split into a new job
    if (isLikelyProseLine(line)) {
      if (!current) {
        current = {
          item: {
            id: createId(mode === "organization" ? "org" : "exp"),
            company: "",
            role: "",
            location: "",
            startDate: "",
            endDate: "",
            highlights: [],
          },
          proseLines: [],
          headerLineCount: 0,
        };
        entries.push(current);
      }
      // Only flush mid-entry prose on blank line if previous sentence is complete and next line isn't lowercase continuation
      const prevProse = current.proseLines[current.proseLines.length - 1] ?? "";
      if (
        hadBlankLine &&
        current.proseLines.length > 0 &&
        /[.!?]$/.test(prevProse) &&
        !/^[a-z]/.test(line)
      ) {
        flushProse(current);
      }
      current.proseLines.push(line);
      hadBlankLine = false;
      continue;
    }

    // 3. Header / Subheader line (dates, title, company, location)
    const { startDate, endDate, remainder } = extractExplicitDates(line);
    const locMatch = remainder.match(LOCATION_PATTERN);
    const detectedLoc = locMatch ? locMatch[0].trim() : "";

    // Clean parts split by "|" or "—"
    const rawParts = remainder
      .split(/\s*[|•—–]\s*/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    // Strip pure location token from parts if it's separate
    const titleParts = rawParts.filter(
      (p) => !locMatch || p.toLowerCase() !== locMatch[0].toLowerCase()
    );

    const isPureMetadataLine =
      (Boolean(startDate) || Boolean(detectedLoc)) && titleParts.length === 0;

    // Attach to current entry if it's a pure date/location sub-line OR second header line before description
    const canAttachAsSubheader =
      current !== null &&
      current.proseLines.length === 0 &&
      current.item.highlights.length === 0 &&
      (isPureMetadataLine ||
        (!hadBlankLine &&
          current.headerLineCount === 1 &&
          (!current.item.company || !current.item.role)));

    if (canAttachAsSubheader && current) {
      if (startDate && !current.item.startDate) {
        current.item.startDate = startDate;
        current.item.endDate = endDate;
      }
      if (detectedLoc && !current.item.location) {
        current.item.location = detectedLoc;
      }

      if (titleParts.length > 0) {
        const existingTitle = current.item.role || current.item.company;
        const { role, company } = assignRoleAndCompany(
          [existingTitle, ...titleParts].filter(Boolean),
          mode
        );
        current.item.role = role;
        current.item.company = company;
        current.headerLineCount += 1;
      }
      hadBlankLine = false;
      continue;
    }

    // Otherwise start a brand new Experience/Organization entry
    flushProse(current);
    const { role, company } = assignRoleAndCompany(titleParts, mode);

    current = {
      item: {
        id: createId(mode === "organization" ? "org" : "exp"),
        company,
        role,
        location: detectedLoc,
        startDate,
        endDate,
        highlights: [],
      },
      proseLines: [],
      headerLineCount: titleParts.length > 0 ? 1 : 0,
    };
    entries.push(current);
    hadBlankLine = false;
  }

  flushProse(current);

  return entries
    .map((e) => e.item)
    .filter(
      (item) =>
        item.role.trim() ||
        item.company.trim() ||
        item.highlights.length > 0
    )
    .map((item) => ({
      ...item,
      highlights: item.highlights.length > 0 ? item.highlights : [""],
    }));
}

function parseProjectLines(lines: string[]): ProjectItem[] {
  interface WorkingProj {
    item: ProjectItem;
    proseLines: string[];
  }
  const entries: WorkingProj[] = [];
  let current: WorkingProj | null = null;
  let hadBlankLine = false;

  const flushProse = (entry: WorkingProj | null) => {
    if (!entry || entry.proseLines.length === 0) return;
    entry.item.highlights.push(
      ...splitParagraphIntoBullets(entry.proseLines.join(" "))
    );
    entry.proseLines = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      hadBlankLine = true;
      continue;
    }
    if (isPageNoiseLine(line)) continue;

    if (isBulletLine(line)) {
      const bullet = stripBulletPrefix(line);
      if (!current) {
        current = {
          item: {
            id: createId("proj"),
            name: "Proyek",
            techStack: "",
            link: "",
            highlights: [],
          },
          proseLines: [],
        };
        entries.push(current);
      }
      flushProse(current);
      if (bullet) current.item.highlights.push(bullet);
      hadBlankLine = false;
      continue;
    }

    if (isLikelyProseLine(line)) {
      if (!current) {
        current = {
          item: {
            id: createId("proj"),
            name: "Proyek",
            techStack: "",
            link: "",
            highlights: [],
          },
          proseLines: [],
        };
        entries.push(current);
      }
      const prevProse = current.proseLines[current.proseLines.length - 1] ?? "";
      if (
        hadBlankLine &&
        current.proseLines.length > 0 &&
        /[.!?]$/.test(prevProse) &&
        !/^[a-z]/.test(line)
      ) {
        flushProse(current);
      }
      current.proseLines.push(line);
      hadBlankLine = false;
      continue;
    }

    const urlMatch = line.match(URL_REGEX)?.[0];
    const cleanLine = urlMatch
      ? line.replace(urlMatch, "").replace(/[()|•—–\s]+$/, "").trim()
      : line;

    const splitParts = cleanLine
      .split(/\s*[|•—–]\s*/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (
      current &&
      current.proseLines.length === 0 &&
      current.item.highlights.length === 0 &&
      !current.item.techStack &&
      !hadBlankLine &&
      splitParts.length <= 1 &&
      cleanLine.includes(",")
    ) {
      current.item.techStack = cleanLine;
      if (urlMatch && !current.item.link) {
        current.item.link = normalizeUrl(urlMatch);
      }
      hadBlankLine = false;
      continue;
    }

    flushProse(current);
    current = {
      item: {
        id: createId("proj"),
        name: splitParts[0] || cleanLine || "Proyek",
        techStack: splitParts.slice(1).join(", "),
        link: urlMatch ? normalizeUrl(urlMatch) : "",
        highlights: [],
      },
      proseLines: [],
    };
    entries.push(current);
    hadBlankLine = false;
  }

  flushProse(current);

  return entries.map((e) => ({
    ...e.item,
    highlights: e.item.highlights.length > 0 ? e.item.highlights : [""],
  }));
}

function parseEducationLines(lines: string[]): EducationItem[] {
  const items: EducationItem[] = [];
  let current: EducationItem | null = null;
  let hadBlankLine = false;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      hadBlankLine = true;
      continue;
    }
    if (isPageNoiseLine(trimmed)) continue;

    const line = stripBulletPrefix(trimmed);
    const gpaMatch = line.match(
      /(?:GPA|IPK)\s*[:\-]?\s*(\d[.,]\d{1,2}(?:\s*\/\s*\d[.,]\d{1,2})?)/i
    );
    const { startDate, endDate } = extractExplicitDates(line);
    const yearRangeMatch = line.match(/\b(19|20)\d{2}\s*[-–—]\s*(?:(19|20)\d{2}|sekarang|present)\b/i);
    const singleYearMatch = line.match(/\b(19|20)\d{2}\b/);
    const periodStr =
      (startDate && endDate ? `${startDate} – ${endDate}` : startDate) ||
      yearRangeMatch?.[0] ||
      singleYearMatch?.[0] ||
      "";

    const locMatch = line.match(LOCATION_PATTERN);
    const looksLikeInstitution =
      /\b(universitas|institut|politeknik|sekolah\s+tinggi|sma|smk|ma|university|institute|college|school|academy|itb|ui|ugm|its|uny|upn|binus|telkom|amikum|amikom|uad|umy|uii)\b/i.test(
        line
      );

    const cleaned = line
      .replace(DATE_RANGE_REGEX, "")
      .replace(SINGLE_MONTH_YEAR_REGEX, "")
      .replace(yearRangeMatch?.[0] ?? "", "")
      .replace(gpaMatch?.[0] ?? "", "")
      .replace(/[()|•—–,\s]+$/, "")
      .trim();

    const rawEduParts = cleaned
      .split(/\s*[|•—–]\s*/)
      .map((p) => p.trim())
      .filter(Boolean);

    // Only remove standalone location token from parts, never strip city inside university name (e.g. Universitas Amikom Yogyakarta)
    const parts = rawEduParts.filter(
      (p) => !locMatch || p.toLowerCase() !== locMatch[0].toLowerCase()
    );

    if (!current || (looksLikeInstitution && (hadBlankLine || current.institution))) {
      current = {
        id: createId("edu"),
        institution: parts[0] || cleaned || line,
        degree: parts.slice(1).join(" · "),
        location: locMatch ? locMatch[0].trim() : "",
        period: periodStr.trim(),
        gpa: gpaMatch ? gpaMatch[1].replace(",", ".") : "",
      };
      items.push(current);
    } else {
      if (gpaMatch && !current.gpa) {
        current.gpa = gpaMatch[1].replace(",", ".");
      }
      if (periodStr && !current.period) {
        current.period = periodStr.trim();
      }
      if (locMatch && !current.location) {
        current.location = locMatch[0].trim();
      }
      if (parts.length > 0 && !current.degree) {
        current.degree = parts.join(" · ");
      }
    }

    hadBlankLine = false;
  }

  return items;
}

function parseSkillsLines(lines: string[]): SkillGroup[] {
  const groups: SkillGroup[] = [];
  const flatTokens: string[] = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || isPageNoiseLine(trimmed)) continue;
    if (URL_REGEX.test(trimmed) && trimmed.replace(URL_REGEX, "").trim().length < 4) {
      URL_REGEX.lastIndex = 0;
      continue;
    }
    URL_REGEX.lastIndex = 0;

    const line = stripBulletPrefix(trimmed);
    if (!line) continue;

    // Skip stray prose sentences that shouldn't be skills
    if (line.endsWith(".") && line.split(/\s+/).length > 6) continue;

    const colonIndex = line.indexOf(":");
    if (colonIndex > 1 && colonIndex < 34) {
      const category = line.slice(0, colonIndex).trim();
      const rawItems = line.slice(colonIndex + 1).trim();
      if (category && rawItems) {
        const cleanedItems = rawItems
          .split(/[,|•;▪]+/)
          .map((t) => t.trim())
          .filter((t) => t.length > 0 && !isPageNoiseLine(t))
          .join(", ");
        if (cleanedItems) {
          groups.push({
            id: createId("skill"),
            category,
            items: cleanedItems,
          });
          continue;
        }
      }
    }

    const tokens = line
      .split(/[,|•;▪]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !isPageNoiseLine(s));

    for (const token of tokens) {
      if (!flatTokens.some((existing) => existing.toLowerCase() === token.toLowerCase())) {
        flatTokens.push(token);
      }
    }
  }

  if (flatTokens.length > 0) {
    groups.push({
      id: createId("skill"),
      category: groups.length === 0 ? "Skills & Competencies" : "Additional Skills",
      items: flatTokens.join(", "),
    });
  }

  return groups;
}

const FULL_DATE_CERT_REGEX =
  /\b(?:\d{1,2}\s+)?(?:jan(?:uari|uary)?|feb(?:ruari|ruary)?|mar(?:et|ch)?|apr(?:il)?|mei|may|jun(?:i|e)?|jul(?:i|y)?|agu(?:stus)?|aug(?:ust)?|sep(?:tember)?|okt(?:ober)?|oct(?:ober)?|nov(?:ember)?|des(?:ember)?|dec(?:ember)?)\s+\d{4}\b/i;

const GENERIC_CERT_DESC_REGEX =
  /^(?:telah\s+lulus|telah\s+menyelesaikan|completed|credential|issued|verified|link|url|sertifikat\s*:|certificate\s*:)/i;

const URL_IN_CERT_REGEX = /https?:\/\/[^\s]+|drive\.google\.com\/[^\s]+/i;

function joinBrokenUrlLines(lines: string[]): string[] {
  const merged: string[] = [];
  for (const raw of lines) {
    const curr = raw.trim();
    if (!curr) continue;
    const prev = merged[merged.length - 1];
    if (
      prev &&
      !/\s/.test(curr) &&
      (/[?&/=\-]$/.test(prev) || /https?:\/\//i.test(prev)) &&
      !/^https?:\/\//i.test(curr)
    ) {
      merged[merged.length - 1] = `${prev}${curr}`;
      continue;
    }
    merged.push(curr);
  }
  return merged;
}

function parseCertificationLines(lines: string[]): CertificationItem[] {
  const preMerged = joinBrokenUrlLines(lines);
  const items: CertificationItem[] = [];
  let current: CertificationItem | null = null;

  for (const rawLine of preMerged) {
    const trimmed = rawLine.trim();
    if (!trimmed || isPageNoiseLine(trimmed)) {
      continue;
    }

    const line = stripBulletPrefix(trimmed);
    const urlMatch = line.match(URL_IN_CERT_REGEX);
    const foundUrl = urlMatch
      ? normalizeUrl(urlMatch[0].replace(/[.,;)]+$/, ""))
      : "";

    const textWithoutUrl = urlMatch
      ? line.replace(urlMatch[0], "").trim()
      : line;

    // 1. Description or URL-only line -> attach URL to current certificate, never create new entry
    const isUrlOnlyLine =
      Boolean(foundUrl) &&
      textWithoutUrl
        .replace(/^(?:link|url|sertifikat|certificate)\s*[:\-]?\s*/i, "")
        .replace(/^[|•—–\-:\s]+|[|•—–\-:\s]+$/g, "").length === 0;

    if (
      isUrlOnlyLine ||
      GENERIC_CERT_DESC_REGEX.test(line) ||
      /^(?:https?:\/\/|drive\.google\.com)/i.test(line)
    ) {
      if (foundUrl && current && !current.url) {
        current.url = foundUrl;
      }
      continue;
    }

    // 2. Issuer & Date line (e.g. "Komdigi | 16 September 2025" or "Paideia | 14 Juli 2026")
    const hasPipe = textWithoutUrl.includes("|");
    const fullDateMatch = textWithoutUrl.match(FULL_DATE_CERT_REGEX);

    if (
      current &&
      !current.issuer &&
      !current.date &&
      (hasPipe || Boolean(fullDateMatch))
    ) {
      if (hasPipe) {
        const pipeParts = textWithoutUrl
          .split("|")
          .map((p) => p.trim())
          .filter(Boolean);
        if (pipeParts.length >= 2) {
          current.issuer = pipeParts[0];
          current.date = pipeParts.slice(1).join(" · ");
        } else if (pipeParts.length === 1) {
          if (FULL_DATE_CERT_REGEX.test(pipeParts[0])) {
            current.date = pipeParts[0];
          } else {
            current.issuer = pipeParts[0];
          }
        }
      } else if (fullDateMatch) {
        current.date = fullDateMatch[0].trim();
        const remainingIssuer = textWithoutUrl
          .replace(fullDateMatch[0], "")
          .replace(/^[|•—–\-,\s]+|[|•—–\-,\s]+$/g, "")
          .trim();
        if (remainingIssuer) {
          current.issuer = remainingIssuer;
        }
      }
      if (foundUrl && !current.url) {
        current.url = foundUrl;
      }
      continue;
    }

    // 3. New Certificate Title line (supports both multi-line title & single-line "Name | Issuer | Date")
    if (hasPipe) {
      const parts = textWithoutUrl
        .split("|")
        .map((p) => p.trim())
        .filter(Boolean);
      current = {
        id: createId("cert"),
        name: parts[0] || textWithoutUrl,
        issuer: parts[1] ?? "",
        date: parts[2] ?? "",
        url: foundUrl || undefined,
      };
      items.push(current);
      continue;
    }

    // Keep years inside certificate title (e.g. "Micro Skill Digital Talent Scholarship 2025")
    current = {
      id: createId("cert"),
      name: textWithoutUrl,
      issuer: "",
      date: "",
      url: foundUrl || undefined,
    };
    items.push(current);
  }

  return items;
}

export function parseRawCVText(
  rawText: string,
  sourceType: "pdf" | "image",
  lineHints?: ExtractedLineHint[]
): ParsedCVResult {
  const linesWithBreaks = rawText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) =>
      line
        .replace(/\s+/g, " ")
        .replace(/\b(linkedin|github)\.\s+com\b/gi, "$1.com")
        .replace(/\bdrive\.\s+google\.\s+com\b/gi, "drive.google.com")
        .replace(/(@[a-zA-Z0-9-]+)\.\s+([a-zA-Z]{2,})/g, "$1.$2")
        .trim()
    );

  // Split lines into top header area vs section buckets (preserving blank lines inside buckets)
  const headerLines: string[] = [];
  const sectionBuckets: Record<SectionId, string[]> = {
    summary: [],
    experience: [],
    organization: [],
    projects: [],
    education: [],
    skills: [],
    certifications: [],
  };

  let activeBucket: SectionId | null = null;
  for (const line of linesWithBreaks) {
    if (!line) {
      if (activeBucket) {
        sectionBuckets[activeBucket].push("");
      }
      continue;
    }
    if (isPageNoiseLine(line)) continue;

    const detected = detectSectionHeader(line);
    if (detected) {
      activeBucket = detected;
      continue;
    }

    if (!activeBucket) {
      headerLines.push(line);
    } else {
      sectionBuckets[activeBucket].push(line);
    }
  }

  // Extract contact information primarily from header area (and safe email/phone/social fallbacks)
  const headerText = headerLines.join("\n");
  const fullTextNonEmpty = linesWithBreaks.filter(Boolean).join("\n");

  const email =
    headerText.match(EMAIL_REGEX)?.[0] ??
    fullTextNonEmpty.match(EMAIL_REGEX)?.[0] ??
    "";
  const phone = extractPhone(headerText) || extractPhone(fullTextNonEmpty);
  const linkedinRaw =
    headerText.match(LINKEDIN_REGEX)?.[0] ??
    fullTextNonEmpty.match(LINKEDIN_REGEX)?.[0] ??
    "";
  const githubRaw =
    headerText.match(GITHUB_REGEX)?.[0] ??
    fullTextNonEmpty.match(GITHUB_REGEX)?.[0] ??
    "";
  const linkedinUrl = linkedinRaw ? normalizeUrl(linkedinRaw) : "";
  const githubUrl = githubRaw ? normalizeUrl(githubRaw) : "";
  const portfolioUrl = extractPortfolioUrl(
    headerText,
    email,
    linkedinUrl,
    githubUrl
  );

  // Location from header area first, then summary noise lines if header was minimal
  const headerLocationMatch =
    headerText.match(LOCATION_PATTERN) ??
    sectionBuckets.summary.join("\n").match(LOCATION_PATTERN);
  const location = headerLocationMatch ? headerLocationMatch[0].trim() : "";

  // Determine fullName: prefer largest fontSize line on page 0 before first section
  let fullName = "";
  if (lineHints && lineHints.length > 0) {
    const topCandidates: ExtractedLineHint[] = [];
    for (const hint of lineHints) {
      if (hint.pageIndex > 0) break;
      if (detectSectionHeader(hint.text)) break;
      if (isContactNoiseLine(hint.text)) continue;
      const cleanNameCandidate = hint.text.split(/[|•]/)[0]?.trim() ?? "";
      const words = cleanNameCandidate.split(/\s+/).filter(Boolean).length;
      if (
        cleanNameCandidate.length >= 3 &&
        words >= 1 &&
        words <= 6 &&
        !cleanNameCandidate.endsWith(".")
      ) {
        topCandidates.push({ ...hint, text: cleanNameCandidate });
      }
    }
    if (topCandidates.length > 0) {
      topCandidates.sort((a, b) => b.fontSize - a.fontSize);
      fullName = topCandidates[0].text;
    }
  }

  const nonContactHeaderLines = headerLines.filter(
    (line) => !isContactNoiseLine(line)
  );

  if (!fullName) {
    const firstCandidate = nonContactHeaderLines[0] ?? "";
    fullName = firstCandidate.split(/[|•]/)[0]?.trim() ?? "";
  }

  // Remaining non-contact header lines (excluding fullName) -> headline or fallback summary
  const remainingHeaderLines = nonContactHeaderLines.filter((line) => {
    const base = line.split(/[|•]/)[0]?.trim() ?? "";
    return base.toLowerCase() !== fullName.toLowerCase();
  });

  let headline = "";
  const fallbackSummaryLines: string[] = [];
  for (const line of remainingHeaderLines) {
    const cleaned = cleanInlineContactArtifacts(line);
    if (!cleaned) continue;
    const words = cleaned.split(/\s+/).length;
    if (!headline && words <= 10 && !cleaned.endsWith(".")) {
      headline = cleaned;
    } else if (words >= 8 || cleaned.endsWith(".")) {
      fallbackSummaryLines.push(cleaned);
    }
  }

  // Strip any leaked contact lines/tokens from Summary
  const cleanSummaryLines = sectionBuckets.summary
    .filter((line) => line.length > 0 && !isContactNoiseLine(line))
    .map((line) => cleanInlineContactArtifacts(line))
    .filter((line) => line.length > 0 && !isContactNoiseLine(line));

  const summary =
    cleanSummaryLines.length > 0
      ? cleanSummaryLines.join(" ").replace(/\s+/g, " ").trim()
      : fallbackSummaryLines.join(" ").replace(/\s+/g, " ").trim();

  const experience = parseWorkOrOrgLines(sectionBuckets.experience, "experience");
  const organization = parseWorkOrOrgLines(
    sectionBuckets.organization,
    "organization"
  );
  const projects = parseProjectLines(sectionBuckets.projects);
  const education = parseEducationLines(sectionBuckets.education);
  const skills = parseSkillsLines(sectionBuckets.skills);
  const certifications = parseCertificationLines(sectionBuckets.certifications);

  const warnings: string[] = [];
  if (!email || !phone) {
    warnings.push(
      "Sebagian info kontak (email atau telepon) tidak terdeteksi — periksa form Identitas."
    );
  }
  if (!linkedinUrl && !githubUrl && !portfolioUrl) {
    warnings.push(
      "Tautan LinkedIn, GitHub, atau Portfolio belum terdeteksi — lengkapi agar skor ATS optimal."
    );
  }
  if (!summary) {
    warnings.push(
      "Bagian Ringkasan / Tentang Saya tidak terdeteksi — tambahkan 25–75 kata ringkasan profil."
    );
  }
  if (experience.length === 0 && organization.length === 0) {
    warnings.push(
      "Bagian Pengalaman tidak terdeteksi otomatis — cek tab Teks Mentah atau tambah manual."
    );
  }
  if (education.length === 0) {
    warnings.push(
      "Bagian Pendidikan tidak terdeteksi otomatis — lengkapi riwayat pendidikan di editor."
    );
  }
  if (skills.length === 0) {
    warnings.push(
      "Bagian Keahlian / Skills tidak terdeteksi — tambahkan keahlian dalam minimal 2 kategori."
    );
  }

  const parsed: Partial<CVData> = {
    personalInfo: {
      fullName,
      headline,
      email,
      phone,
      location,
      linkedinUrl,
      githubUrl,
      portfolioUrl,
    },
    summary,
    experience,
    organization,
    projects,
    education,
    skills,
    certifications,
  };

  return {
    rawText,
    sourceType,
    originalFilePreviews: [],
    parsed,
    warnings,
  };
}

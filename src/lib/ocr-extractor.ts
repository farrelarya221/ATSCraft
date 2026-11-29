import type { ExtractedLineHint } from "@/types/cv";

export interface ExtractionProgress {
  progress: number;
  stage: string;
}

export interface RawExtractionResult {
  rawText: string;
  sourceType: "pdf" | "image";
  originalFilePreviews: string[];
  lineHints?: ExtractedLineHint[];
  isScannedPdf?: boolean;
}

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PREVIEW_PAGES = 3;

const IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export function validateCVFile(file: File):
  | { ok: true; sourceType: "pdf" | "image" }
  | { ok: false; error: string } {
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      ok: false,
      error: `Ukuran file (${sizeMb} MB) melebihi batas maksimal 5 MB. Kompres file terlebih dahulu lalu coba lagi.`,
    };
  }

  const lowerName = file.name.toLowerCase();
  const isPdf =
    file.type === "application/pdf" || lowerName.endsWith(".pdf");
  const isImage =
    IMAGE_MIME_TYPES.has(file.type) ||
    /\.(jpe?g|png|webp)$/i.test(lowerName);

  if (!isPdf && !isImage) {
    return {
      ok: false,
      error:
        "Format file tidak didukung. Unggah dokumen PDF atau gambar JPG, PNG, maupun WebP.",
    };
  }

  return {
    ok: true,
    sourceType: isPdf ? "pdf" : "image",
  };
}

export interface PdfTextItemLike {
  str?: string;
  width?: number;
  height?: number;
  hasEOL?: boolean;
  transform?: number[];
}

export interface PdfLinkAnnotationLike {
  subtype?: string;
  url?: string;
  rect?: number[]; // [x1, y1, x2, y2] in PDF user space
}

interface PositionedToken {
  str: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
}

interface GroupedRow {
  anchorY: number;
  y: number;
  fontSize: number;
  tokens: PositionedToken[];
  text: string;
}

function isAllCapsHeadingText(text: string): boolean {
  const lettersOnly = text.replace(/[^a-zA-Z]/g, "");
  if (lettersOnly.length < 3) return false;
  return lettersOnly === lettersOnly.toUpperCase() && text.length <= 50;
}

/**
 * Reconstructs visual reading order (top-to-bottom Y, left-to-right X)
 * from unordered PDF text layers (such as Canva exports) and merges
 * embedded PDF link annotations (e.g. Google Drive certificates).
 */
export function reconstructPdfPageLines(
  rawItems: unknown[],
  pageIndex: number,
  annotations: PdfLinkAnnotationLike[] = []
): { text: string; hints: ExtractedLineHint[] } {
  const tokens: PositionedToken[] = [];

  for (const rawItem of rawItems) {
    const item = rawItem as PdfTextItemLike;
    if (typeof item.str !== "string" || item.str.length === 0) continue;
    const transform = item.transform;
    if (!transform || transform.length < 6) continue;

    const x = transform[4];
    const y = transform[5];
    const fontSize =
      Math.hypot(transform[0], transform[1]) ||
      Math.abs(transform[3]) ||
      item.height ||
      10;
    const width = item.width ?? 0;

    if (!item.str.trim() && width <= 0) continue;

    tokens.push({
      str: item.str,
      x,
      y,
      width,
      fontSize,
    });
  }

  if (tokens.length === 0) {
    return { text: "", hints: [] };
  }

  // Sort strictly top-to-bottom (Y descending), then left-to-right (X ascending)
  tokens.sort((a, b) => {
    if (Math.abs(a.y - b.y) > 5) {
      return b.y - a.y;
    }
    return a.x - b.x;
  });

  // Group into rows where |a.y - b.y| <= 5
  const rows: GroupedRow[] = [];
  for (const token of tokens) {
    const lastRow = rows[rows.length - 1];
    if (lastRow && Math.abs(token.y - lastRow.anchorY) <= 5) {
      lastRow.tokens.push(token);
    } else {
      rows.push({
        anchorY: token.y,
        y: token.y,
        fontSize: token.fontSize,
        tokens: [token],
        text: "",
      });
    }
  }

  // Sort rows top-to-bottom (Y desc) and items inside each row left-to-right (X asc)
  rows.sort((a, b) => b.anchorY - a.anchorY);

  for (const row of rows) {
    row.tokens.sort((a, b) => a.x - b.x);
    let combined = "";
    let prev: PositionedToken | null = null;
    let maxFont = 0;

    for (const tok of row.tokens) {
      maxFont = Math.max(maxFont, tok.fontSize);
      const part = tok.str;

      if (!prev) {
        combined = part;
        prev = tok;
        continue;
      }

      const prevEnd = prev.x + prev.width;
      const gap = tok.x - prevEnd;
      const refSize = Math.max(tok.fontSize, prev.fontSize, 8);

      const alreadyHasBoundarySpace =
        combined.endsWith(" ") || part.startsWith(" ");

      if (!alreadyHasBoundarySpace) {
        if (gap > refSize * 2.5 && combined.trim() && part.trim()) {
          combined += " | ";
        } else if (
          gap > refSize * 0.14 &&
          !/^[,.;:!?)]/.test(part)
        ) {
          combined += " ";
        }
      }

      combined += part;
      prev = tok;
    }

    row.fontSize = maxFont || row.fontSize;
    row.text = combined.replace(/\s+/g, " ").trim();
  }

  const nonEmptyRows = rows.filter((r) => r.text.length > 0);
  if (nonEmptyRows.length === 0) {
    return { text: "", hints: [] };
  }

  // Compute median body font size across non-empty rows
  const sortedSizes = nonEmptyRows
    .map((r) => r.fontSize)
    .sort((a, b) => a - b);
  const avgBodyFontSize = sortedSizes[Math.floor(sortedSizes.length / 2)] || 10;

  // Attach any embedded PDF link annotations whose URL isn't already visible in row text
  const fullVisibleLower = nonEmptyRows
    .map((r) => r.text.toLowerCase())
    .join("\n");

  for (const annot of annotations) {
    if (annot.subtype !== "Link" || !annot.url) continue;
    const url = annot.url.trim();
    if (!/^https?:\/\//i.test(url)) continue;
    if (fullVisibleLower.includes(url.toLowerCase())) continue;

    const rect = annot.rect;
    if (!rect || rect.length < 4) continue;
    const midY = (rect[1] + rect[3]) / 2;

    let bestRow: GroupedRow | null = null;
    let bestDist = Infinity;
    for (const r of nonEmptyRows) {
      const dist = Math.abs(r.anchorY - midY);
      if (dist < bestDist) {
        bestDist = dist;
        bestRow = r;
      }
    }

    if (bestRow && bestDist <= 28 && !bestRow.text.includes(url)) {
      bestRow.text = `${bestRow.text} | ${url}`;
    }
  }

  const outputLines: string[] = [];
  const hints: ExtractedLineHint[] = [];

  for (let i = 0; i < nonEmptyRows.length; i++) {
    const row = nonEmptyRows[i];
    const prevRow = i > 0 ? nonEmptyRows[i - 1] : null;

    if (prevRow) {
      const deltaY = prevRow.anchorY - row.anchorY;
      if (deltaY > row.fontSize * 1.4) {
        outputLines.push("");
      }
    }

    const isLikelyHeading =
      isAllCapsHeadingText(row.text) ||
      row.fontSize > avgBodyFontSize * 1.18;

    outputLines.push(row.text);
    hints.push({
      text: row.text,
      fontSize: Number(row.fontSize.toFixed(2)),
      isLikelyHeading,
      pageIndex,
    });
  }

  return {
    text: outputLines.join("\n"),
    hints,
  };
}

async function extractTextFromPdf(
  file: File,
  onProgress: (info: ExtractionProgress) => void
): Promise<RawExtractionResult> {
  onProgress({ progress: 10, stage: "Memuat pembaca PDF di browser..." });

  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  onProgress({ progress: 22, stage: "Membaca struktur & koordinat PDF..." });
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  const pageTexts: string[] = [];
  const allHints: ExtractedLineHint[] = [];
  const originalFilePreviews: string[] = [];
  const totalPages = pdf.numPages;

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const [content, annotations] = await Promise.all([
      page.getTextContent(),
      page.getAnnotations().catch(() => []),
    ]);

    const { text, hints } = reconstructPdfPageLines(
      content.items,
      pageNum - 1,
      annotations as PdfLinkAnnotationLike[]
    );
    pageTexts.push(text);
    allHints.push(...hints);

    // Render original PDF page to Data URL for Before vs After panel (up to 3 pages)
    if (pageNum <= MAX_PREVIEW_PAGES && typeof document !== "undefined") {
      try {
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        const canvasContext = canvas.getContext("2d");
        if (canvasContext) {
          await page.render({ canvas, canvasContext, viewport }).promise;
          originalFilePreviews.push(canvas.toDataURL("image/jpeg", 0.9));
        }
        canvas.width = 0;
        canvas.height = 0;
      } catch {
        // Non-fatal: preview falls back cleanly if canvas fails
      }
    }

    const pct = Math.min(88, 22 + Math.round((pageNum / totalPages) * 66));
    onProgress({
      progress: pct,
      stage: `Menyusun halaman ${pageNum} dari ${totalPages} (${originalFilePreviews.length} preview)...`,
    });
  }

  const rawText = pageTexts.filter(Boolean).join("\n\n").trim();
  const nonSpaceChars = rawText.replace(/\s+/g, "").length;

  return {
    rawText,
    sourceType: "pdf",
    originalFilePreviews,
    lineHints: allHints,
    isScannedPdf: nonSpaceChars < 20,
  };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Gagal membaca pratinjau gambar."));
      }
    };
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });
}

function mapTesseractStage(status: string): string {
  const s = status.toLowerCase();
  if (s.includes("loading tesseract")) return "Memuat mesin OCR...";
  if (s.includes("initializing tesseract")) return "Menginisialisasi worker OCR...";
  if (s.includes("loading language")) return "Mengunduh model bahasa (ENG/IND)...";
  if (s.includes("initializing api")) return "Menyiapkan pembacaan teks...";
  if (s.includes("recognizing")) return "Membaca teks CV dari gambar...";
  return "Memproses gambar CV...";
}

async function extractTextFromImage(
  file: File,
  onProgress: (info: ExtractionProgress) => void
): Promise<RawExtractionResult> {
  onProgress({ progress: 6, stage: "Memuat gambar & mesin OCR..." });

  const [imageDataUrl, { createWorker }] = await Promise.all([
    readFileAsDataUrl(file).catch(() => ""),
    import("tesseract.js"),
  ]);

  let lastProgress = 8;
  const logger = (msg: { status?: string; progress?: number }) => {
    const status = msg.status ?? "";
    const pct = typeof msg.progress === "number" ? msg.progress : 0;

    let mapped = lastProgress;
    if (status.includes("recognizing")) {
      mapped = Math.max(lastProgress, 35 + Math.round(pct * 55));
    } else if (pct > 0) {
      mapped = Math.max(lastProgress, 10 + Math.round(pct * 22));
    }
    lastProgress = Math.min(92, mapped);

    onProgress({
      progress: lastProgress,
      stage: mapTesseractStage(status),
    });
  };

  let worker: Awaited<ReturnType<typeof createWorker>> | null = null;
  try {
    try {
      worker = await createWorker("eng+ind", 1, { logger });
    } catch {
      onProgress({
        progress: 18,
        stage: "Memuat model bahasa Inggris (fallback)...",
      });
      worker = await createWorker("eng", 1, { logger });
    }

    const result = await worker.recognize(file);
    const rawText = (result?.data?.text ?? "").trim();
    return {
      rawText,
      sourceType: "image",
      originalFilePreviews: imageDataUrl ? [imageDataUrl] : [],
    };
  } finally {
    if (worker) {
      await worker.terminate().catch(() => {});
    }
  }
}

export async function extractCVText(
  file: File,
  onProgress: (info: ExtractionProgress) => void
): Promise<RawExtractionResult> {
  const validation = validateCVFile(file);
  if (!validation.ok) {
    throw new Error(validation.error);
  }

  if (validation.sourceType === "pdf") {
    return extractTextFromPdf(file, onProgress);
  }
  return extractTextFromImage(file, onProgress);
}

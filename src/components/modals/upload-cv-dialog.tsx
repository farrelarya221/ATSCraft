"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Copy,
  FileText,
  Image as ImageIcon,
  Loader2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { parseRawCVText } from "@/lib/cv-parser";
import { extractCVText } from "@/lib/ocr-extractor";
import { cn } from "@/lib/utils";
import type { ParsedCVResult } from "@/types/cv";

interface UploadCVDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApplyParsed: (result: ParsedCVResult) => void;
}

export function UploadCVDialog({
  open,
  onOpenChange,
  onApplyParsed,
}: UploadCVDialogProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [stage, setStage] = React.useState("");
  const [fileName, setFileName] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [scannedPdfWarning, setScannedPdfWarning] = React.useState(false);
  const [parsedResult, setParsedResult] = React.useState<ParsedCVResult | null>(
    null
  );

  const resetState = React.useCallback(() => {
    setIsProcessing(false);
    setProgress(0);
    setStage("");
    setFileName("");
    setErrorMsg(null);
    setScannedPdfWarning(false);
    setParsedResult(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }, []);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && !isProcessing) {
      resetState();
    }
    if (!isProcessing) {
      onOpenChange(nextOpen);
    }
  };

  const processFile = async (file: File) => {
    setErrorMsg(null);
    setScannedPdfWarning(false);
    setParsedResult(null);
    setFileName(file.name);
    setIsProcessing(true);
    setProgress(5);
    setStage("Memeriksa berkas...");

    try {
      const extracted = await extractCVText(file, (info) => {
        setProgress(info.progress);
        setStage(info.stage);
      });

      if (extracted.isScannedPdf) {
        setScannedPdfWarning(true);
        setProgress(100);
        setStage("PDF terdeteksi sebagai gambar/scan");
        setIsProcessing(false);
        return;
      }

      if (!extracted.rawText.trim()) {
        setErrorMsg(
          "Tidak ada teks yang terbaca dari file ini. Pastikan gambar jelas, tidak terpotong, dan berorientasi tegak."
        );
        setIsProcessing(false);
        return;
      }

      setProgress(96);
      setStage("Memetakan seksi & struktur CV...");

      const parsed = parseRawCVText(
        extracted.rawText,
        extracted.sourceType,
        extracted.lineHints
      );
      parsed.originalFilePreviews = extracted.originalFilePreviews;

      setProgress(100);
      setStage("Ekstraksi selesai");
      setParsedResult(parsed);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Gagal memproses file. Coba lagi dengan file lain.";
      setErrorMsg(message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isProcessing) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleCopyRawText = async () => {
    if (!parsedResult?.rawText) return;
    try {
      await navigator.clipboard.writeText(parsedResult.rawText);
      toast.success("Teks mentah hasil scan berhasil disalin.");
    } catch {
      toast.error("Gagal menyalin teks ke clipboard.");
    }
  };

  const handleApply = () => {
    if (!parsedResult) return;
    onApplyParsed(parsedResult);
    resetState();
    onOpenChange(false);
  };

  const info = parsedResult?.parsed.personalInfo;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[88vh] flex flex-col overflow-hidden p-0 gap-0">
        <DialogHeader className="px-6 pt-5 pb-4 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-secondary border border-border text-foreground">
              <Upload className="size-3.5" />
            </span>
            <div>
              <DialogTitle className="text-base font-semibold tracking-tight">
                Upload &amp; Perbaiki CV Lama
              </DialogTitle>
              <DialogDescription className="text-xs mt-0.5">
                Diproses 100% secara lokal di browser Anda (tanpa unggah ke
                server atau API key).
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {!parsedResult && (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                if (!isProcessing) setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => !isProcessing && inputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && !isProcessing) {
                  e.preventDefault();
                  inputRef.current?.click();
                }
              }}
              className={cn(
                "relative rounded-xl border border-dashed p-7 text-center transition-colors cursor-pointer select-none",
                isDragging
                  ? "border-emerald-600 bg-emerald-500/5"
                  : "border-border hover:border-foreground/35 bg-muted/35",
                isProcessing && "pointer-events-none opacity-80"
              )}
            >
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />

              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-card">
                {isProcessing ? (
                  <Loader2 className="size-5 animate-spin text-emerald-600" />
                ) : (
                  <FileText className="size-5 text-foreground/80" />
                )}
              </div>

              <p className="text-sm font-medium text-foreground">
                {isProcessing
                  ? `Memproses ${fileName}...`
                  : "Seret file CV ke sini, atau klik untuk memilih"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Mendukung{" "}
                <span className="font-mono text-[11px] text-foreground/80">
                  .PDF
                </span>{" "}
                (termasuk ekspor Canva) maupun foto/screenshot galeri (
                <span className="font-mono text-[11px] text-foreground/80">
                  JPG, PNG, WebP
                </span>
                ) · Maks. 5 MB
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <Badge variant="outline" className="font-normal text-[11px]">
                  <FileText className="size-3 mr-1" />
                  PDF Visual Coordinate Parser
                </Badge>
                <Badge variant="outline" className="font-normal text-[11px]">
                  <ImageIcon className="size-3 mr-1" />
                  OCR Foto &amp; Screenshot (ENG/IND)
                </Badge>
              </div>
            </div>
          )}

          {isProcessing && (
            <div className="rounded-lg border border-border bg-card p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">{stage}</span>
                <span className="font-mono tabular-nums text-muted-foreground">
                  {progress}%
                </span>
              </div>
              <Progress value={progress} className="h-1.5" />
            </div>
          )}

          {scannedPdfWarning && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm space-y-2">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="size-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-medium text-foreground">
                    PDF ini terdeteksi sebagai hasil scan / gambar
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Berkas PDF Anda tidak memiliki lapisan teks yang dapat
                    diseleksi. Silakan ambil screenshot atau ekspor halaman
                    menjadi gambar <span className="font-mono">JPG/PNG</span>,
                    lalu unggah kembali di sini untuk dipindai menggunakan mesin
                    OCR.
                  </p>
                </div>
              </div>
              <div className="pl-6.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={resetState}
                >
                  Pilih File Gambar / PDF Lain
                </Button>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3.5 text-xs text-destructive flex items-start gap-2.5">
              <AlertTriangle className="size-4 shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <p className="font-medium">{errorMsg}</p>
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={resetState}
                >
                  Coba Lagi
                </Button>
              </div>
            </div>
          )}

          {parsedResult && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5">
                <div className="flex items-center gap-2 text-xs">
                  <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    Berhasil mengekstrak{" "}
                    <strong className="font-semibold">{fileName}</strong>
                    {parsedResult.originalFilePreviews.length > 0 && (
                      <span className="text-muted-foreground">
                        {" "}
                        · {parsedResult.originalFilePreviews.length} halaman
                        preview Before siap
                      </span>
                    )}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={resetState}
                >
                  Ganti File
                </Button>
              </div>

              <Tabs defaultValue="review" className="w-full">
                <TabsList className="w-full grid grid-cols-2">
                  <TabsTrigger value="review">
                    Ringkasan Hasil Parsing
                  </TabsTrigger>
                  <TabsTrigger value="raw">
                    Teks Mentah Hasil Scan
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="review" className="mt-3 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="rounded-lg border border-border bg-card p-3 space-y-1">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                        Identitas &amp; Kontak
                      </p>
                      <p className="text-sm font-semibold truncate">
                        {info?.fullName || "— (Belum terdeteksi)"}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {info?.email || "Email belum terdeteksi"} ·{" "}
                        {info?.phone || "No. HP belum terdeteksi"}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {info?.location || "Lokasi belum terdeteksi"}
                      </p>
                    </div>

                    <div className="rounded-lg border border-border bg-card p-3 space-y-1.5">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                        Seksi Terdeteksi
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="secondary" className="font-mono text-[11px]">
                          Ringkasan: {parsedResult.parsed.summary ? "Ada" : "0"}
                        </Badge>
                        <Badge variant="secondary" className="font-mono text-[11px]">
                          Kerja: {parsedResult.parsed.experience?.length ?? 0}
                        </Badge>
                        <Badge variant="secondary" className="font-mono text-[11px]">
                          Organisasi:{" "}
                          {parsedResult.parsed.organization?.length ?? 0}
                        </Badge>
                        <Badge variant="secondary" className="font-mono text-[11px]">
                          Pendidikan:{" "}
                          {parsedResult.parsed.education?.length ?? 0}
                        </Badge>
                        <Badge variant="secondary" className="font-mono text-[11px]">
                          Skill Grup: {parsedResult.parsed.skills?.length ?? 0}
                        </Badge>
                        <Badge variant="secondary" className="font-mono text-[11px]">
                          Sertifikat:{" "}
                          {parsedResult.parsed.certifications?.length ?? 0}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {parsedResult.warnings.length > 0 && (
                    <div className="rounded-lg border border-amber-500/35 bg-amber-500/8 p-3.5 space-y-1.5">
                      <p className="text-xs font-medium text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                        <AlertTriangle className="size-3.5" />
                        Catatan Pemetaan ({parsedResult.warnings.length})
                      </p>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-muted-foreground">
                        {parsedResult.warnings.map((w, idx) => (
                          <li key={idx}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="raw" className="mt-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      Teks sudah diurutkan berdasarkan koordinat visual (Y, X).
                    </span>
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={handleCopyRawText}
                    >
                      <Copy className="size-3 mr-1" />
                      Salin Teks
                    </Button>
                  </div>
                  <pre className="max-h-56 overflow-y-auto rounded-lg border border-border bg-muted/50 p-3 text-[11px] font-mono leading-relaxed whitespace-pre-wrap break-words text-foreground/90">
                    {parsedResult.rawText}
                  </pre>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>

        <DialogFooter className="px-6 py-3.5 mx-0 mb-0 rounded-b-xl border-t border-border bg-muted/40">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={isProcessing}
          >
            Batal
          </Button>
          <Button
            type="button"
            disabled={!parsedResult || isProcessing}
            onClick={handleApply}
          >
            Terapkan &amp; Mulai Perbaiki
            <ArrowRight className="size-3.5 ml-1.5" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

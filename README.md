# ATSCraft — ATS-Friendly CV Studio & Client-Side Importer

**ATSCraft** adalah aplikasi web editor dan pembenah CV ramah ATS (*Applicant Tracking System*) bergaya *split-screen*: buat CV dari awal atau unggah CV lama (**PDF teks maupun foto/screenshot dari galeri**), evaluasi dengan **ATS Readiness Score**, rapikan struktur lewat editor drag-and-drop, lalu ekspor sebagai **PDF A4 vektor** (*selectable text*).

Seluruh pemrosesan dokumen berjalan **100% di browser (client-side)** tanpa server, tanpa login, dan tanpa API key.

## Fitur Utama

- **Upload & Perbaiki CV 100% di Browser**
  - Ekstraksi teks PDF multi-halaman langsung di sisi client menggunakan `pdfjs-dist` (`public/pdf.worker.min.mjs`).
  - OCR gambar & screenshot galeri (`JPG`, `PNG`, `WebP`) langsung di browser menggunakan `tesseract.js` (`eng+ind` dengan fallback `eng`) lengkap dengan indikator progres bertahap.
  - *Heuristic bilingual parser* (Indonesia & Inggris) untuk memetakan kontak, tautan profesional, ringkasan, pengalaman, proyek, pendidikan, dan keahlian, disertai tab tinjauan & teks mentah sebelum diterapkan.
- **Real-Time ATS Readiness Scorer (0–100)**
  - Menilai kelengkapan kontak, tautan profesional, panjang ringkasan ideal (25–75 kata), struktur pengalaman/proyek, metrik dampak terukur, dan kategorisasi keahlian — lengkap dengan tombol lompat langsung ke seksi terkait.
- **Split-Screen Editor & Drag-and-Drop Section Reordering**
  - Urutkan seksi CV secara real-time dengan `@dnd-kit`, toggle tampilkan/sembunyikan seksi tanpa menghapus data, serta indikator metrik terukur pada tiap poin pencapaian.
  - Mode *split-screen* 50/50 di desktop dan *tab switcher* (`Editor` | `Preview CV` | `Skor ATS`) di layar mobile.
- **Before vs After CV Comparison & Quick Fix Helper**
  - Snapshot otomatis `originalCV` dan `originalScore` setiap kali Anda mengunggah CV atau mencoba **Contoh CV Bermasalah**.
  - Mode **Before vs After** menampilkan **Impact Summary Bar** (mis. `Skor ATS: 35 → 90 (+55 poin)`), daftar perbaikan terdeteksi, serta perbandingan kertas A4 *side-by-side* di desktop (atau toggle *Before/After* di layar sempit).
  - Tombol **Bantu Perbaiki** pada audit ATS mengarahkan langsung ke seksi terkait disertai formula siap pakai (*Action Verb + Konteks + Metrik Terukur*).
- **Live A4 Preview & Vector PDF Export**
  - Dua template ATS single-column (`Classic ATS` dengan `Source Serif 4` ala Jake's Resume & `Modern Minimal` dengan `Inter`), proporsi cetak A4 `210mm × 297mm`, indikator *1 Halaman A4*, garis batas halaman 1 otomatis, kontrol zoom (`Fit`, `75%`, `100%`), serta ekspor PDF vektor menggunakan `react-to-print` (`@page` + `break-inside: avoid`).
- **Portabilitas & Demo Instan**
  - Persistensi otomatis `localStorage`, tombol **Coba Contoh CV Bermasalah**, **Reset Data Demo**, serta **Export / Import JSON** tervalidasi Zod.

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript, Turbopack)
- **Styling & UI:** Tailwind CSS v4, shadcn/ui (Radix UI primitives), Lucide Icons, `next-themes`
- **State & Form:** Zustand (`persist`), React Hook Form, Zod
- **Interaktivitas & Dokumen:** `@dnd-kit/core`, `@dnd-kit/sortable`, `pdfjs-dist`, `tesseract.js`, `react-to-print`

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

### Build Produksi

```bash
npm run lint
npm run build
npm run start
```

> **Catatan:** Skrip `postinstall` otomatis menyalin `pdf.worker.min.mjs` dari `node_modules/pdfjs-dist/build/` ke folder `public/` agar PDF parser bekerja lintas platform (termasuk saat deploy ke Vercel).

## Tips Cetak PDF Bersih

Saat mengklik **Download PDF**, pastikan opsi **"Headers and footers"** pada dialog print browser dalam keadaan nonaktif agar tanggal/URL browser tidak tercetak di tepi halaman A4.

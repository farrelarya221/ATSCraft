import type { CVData } from "@/types/cv";

export const SEED_CV_OPTIMAL: CVData = {
  personalInfo: {
    fullName: "Raka Pratama",
    headline: "Frontend Developer — React, TypeScript & Design Systems",
    email: "raka.pratama@devmail.id",
    phone: "+62 812-8490-3312",
    location: "Jakarta Selatan, Indonesia",
    linkedinUrl: "https://linkedin.com/in/rakapratama-dev",
    githubUrl: "https://github.com/rakapratama",
    portfolioUrl: "https://rakapratama.dev",
  },
  summary:
    "Frontend Developer berorientasi detail dengan pengalaman membangun antarmuka web cepat dan aksesibel menggunakan React, Next.js, dan TypeScript. Terbiasa menerjemahkan sistem desain menjadi komponen modular, memangkas waktu muat hingga 38%, serta berkolaborasi erat bersama tim produk dalam siklus rilis mingguan.",
  experience: [
    {
      id: "exp-1",
      company: "PT Karsa Digital Nusantara",
      role: "Frontend Developer Intern",
      location: "Jakarta (Hybrid)",
      startDate: "Jun 2025",
      endDate: "Sep 2025",
      highlights: [
        "Membangun 24+ komponen UI aksesibel berbasis React, TypeScript, dan Tailwind CSS untuk dashboard analitik B2B.",
        "Mengoptimalkan code-splitting dan image lazy-loading sehingga memangkas Largest Contentful Paint sebesar 38% (dari 2.9s menjadi 1.8s).",
        "Mengintegrasikan validasi formulir real-time dengan React Hook Form & Zod, menurunkan error input pengguna hingga 45%.",
      ],
    },
    {
      id: "exp-2",
      company: "Laboratorium Rekayasa Web Kampus",
      role: "Asisten Praktikum & UI Engineer",
      location: "Bandung",
      startDate: "Sep 2024",
      endDate: "Mei 2025",
      highlights: [
        "Membimbing 60+ mahasiswa dalam pengembangan aplikasi web modern menggunakan Next.js App Router dan REST API.",
        "Merancang starter kit dokumentasi dan CI lint check yang mempercepat setup proyek mingguan hingga 2x lebih singkat.",
      ],
    },
  ],
  organization: [],
  projects: [
    {
      id: "proj-1",
      name: "FinTrack — Personal Cashflow Dashboard",
      techStack: "Next.js, TypeScript, Zustand, Recharts",
      link: "https://github.com/rakapratama/fintrack",
      highlights: [
        "Mengembangkan aplikasi pencatatan arus kas client-side yang memproses 1.500+ transaksi dalam waktu di bawah 40ms.",
        "Mencapai skor Lighthouse 98 untuk Performance & Accessibility melalui optimasi rendering grafik dan navigasi keyboard.",
      ],
    },
    {
      id: "proj-2",
      name: "SnapDoc — Markdown & PDF Note Studio",
      techStack: "React, Tailwind CSS, IndexedDB",
      link: "https://snapdoc.rakapratama.dev",
      highlights: [
        "Merancang editor catatan split-screen offline-first yang dipakai oleh 320+ pengguna beta aktif mingguan.",
        "Menyusun aturan cetak CSS @media print untuk ekspor dokumen A4 bersih dengan dukungan shortcut keyboard penuh.",
      ],
    },
  ],
  education: [
    {
      id: "edu-1",
      institution: "Institut Teknologi Bandung",
      degree: "S1 Teknik Informatika",
      location: "Bandung, Indonesia",
      period: "2022 – Sekarang",
      gpa: "3.82 / 4.00",
    },
  ],
  skills: [
    {
      id: "skill-1",
      category: "Languages",
      items: "TypeScript, JavaScript (ES2024), HTML5, CSS3, SQL",
    },
    {
      id: "skill-2",
      category: "Frameworks & UI",
      items: "React 19, Next.js (App Router), Tailwind CSS, shadcn/ui, Zustand",
    },
    {
      id: "skill-3",
      category: "Tools & Quality",
      items: "Git, Vitest, Playwright, Figma, Chrome DevTools, ESLint",
    },
  ],
  certifications: [],
  sectionOrder: [
    "summary",
    "experience",
    "organization",
    "projects",
    "education",
    "skills",
    "certifications",
  ],
  hiddenSections: [],
  template: "classic",
};

export const SEED_CV_NEEDS_FIX: CVData = {
  personalInfo: {
    fullName: "Budi Santoso",
    headline: "Fresh Graduate Web Developer",
    email: "budi.santoso99@gmail.com",
    phone: "081344556677",
    location: "Surabaya",
    linkedinUrl: "",
    githubUrl: "",
    portfolioUrl: "",
  },
  summary:
    "Saya lulusan baru bidang teknologi informasi yang pekerja keras dan siap belajar membuat website perusahaan.",
  experience: [
    {
      id: "exp-messy-1",
      company: "CV Karya Mandiri",
      role: "Magang Web",
      location: "Surabaya",
      startDate: "Jan 2025",
      endDate: "Mar 2025",
      highlights: [
        "Membantu tim membuat tampilan halaman website perusahaan.",
        "Memperbaiki bug tampilan yang dilaporkan oleh atasan.",
      ],
    },
  ],
  organization: [],
  projects: [
    {
      id: "proj-messy-1",
      name: "Website Toko Baju",
      techStack: "HTML, CSS, JavaScript",
      link: "",
      highlights: [
        "Membuat halaman katalog produk dan keranjang belanja sederhana.",
        "Mengatur warna dan tata letak tombol agar terlihat menarik.",
      ],
    },
  ],
  education: [
    {
      id: "edu-messy-1",
      institution: "Universitas Nusantara",
      degree: "S1 Sistem Informasi",
      location: "Surabaya",
      period: "2021 – 2025",
      gpa: "",
    },
  ],
  skills: [
    {
      id: "skill-messy-1",
      category: "Keahlian",
      items: "HTML, CSS, JavaScript, Microsoft Word, Canva",
    },
  ],
  certifications: [],
  sectionOrder: [
    "summary",
    "experience",
    "organization",
    "projects",
    "education",
    "skills",
    "certifications",
  ],
  hiddenSections: [],
  template: "classic",
};

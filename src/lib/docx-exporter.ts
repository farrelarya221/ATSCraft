import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { formatDisplayUrl, normalizeUrl } from "@/lib/utils";
import type { CVData, ExperienceItem, SectionId } from "@/types/cv";

const NO_BORDER = {
  style: BorderStyle.NONE,
  size: 0,
  color: "FFFFFF",
} as const;

const TABLE_NO_BORDERS = {
  top: NO_BORDER,
  bottom: NO_BORDER,
  left: NO_BORDER,
  right: NO_BORDER,
  insideHorizontal: NO_BORDER,
  insideVertical: NO_BORDER,
};

const SECTION_TITLES: Record<SectionId, string> = {
  summary: "SUMMARY",
  experience: "EXPERIENCE",
  organization: "ORGANIZATIONS",
  projects: "PROJECTS",
  education: "EDUCATION",
  skills: "TECHNICAL SKILLS",
  certifications: "CERTIFICATIONS",
};

function createSectionHeading(title: string, font: string): Paragraph {
  return new Paragraph({
    keepNext: true,
    spacing: { before: 200, after: 80 },
    border: {
      bottom: {
        style: BorderStyle.SINGLE,
        size: 6,
        color: "18181B",
        space: 2,
      },
    },
    children: [
      new TextRun({
        text: title,
        bold: true,
        size: 22, // 11pt
        font,
        color: "111111",
      }),
    ],
  });
}

function createTwoColRow(
  leftChildren: Array<TextRun | ExternalHyperlink>,
  rightChildren: Array<TextRun | ExternalHyperlink>,
  spacingAfter = 20
): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: TABLE_NO_BORDERS,
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: 75, type: WidthType.PERCENTAGE },
            borders: TABLE_NO_BORDERS,
            margins: { top: 0, bottom: 0, left: 0, right: 80 },
            children: [
              new Paragraph({
                spacing: { before: 0, after: spacingAfter },
                children: leftChildren,
              }),
            ],
          }),
          new TableCell({
            width: { size: 25, type: WidthType.PERCENTAGE },
            borders: TABLE_NO_BORDERS,
            margins: { top: 0, bottom: 0, left: 80, right: 0 },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                spacing: { before: 0, after: spacingAfter },
                children: rightChildren,
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function createBulletParagraph(text: string, font: string): Paragraph {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 0, after: 35, line: 276 },
    children: [
      new TextRun({
        text,
        size: 20, // 10pt
        font,
        color: "1F2937",
      }),
    ],
  });
}

function buildExperienceBlocks(
  items: ExperienceItem[],
  font: string,
  preferRoleFirst = false
): Array<Paragraph | Table> {
  const blocks: Array<Paragraph | Table> = [];

  for (const item of items) {
    const periodStr = [item.startDate, item.endDate]
      .map((s) => s.trim())
      .filter(Boolean)
      .join(" – ");
    const hasCompany = item.company.trim().length > 0;
    const hasRole = item.role.trim().length > 0;

    const primaryTitle = preferRoleFirst
      ? item.role.trim() || item.company.trim()
      : item.company.trim() || item.role.trim();
    const secondaryTitle = preferRoleFirst
      ? hasRole && hasCompany
        ? item.company.trim()
        : ""
      : hasCompany && hasRole
        ? item.role.trim()
        : "";

    const showRow2 =
      Boolean(secondaryTitle) || Boolean(periodStr && item.location.trim());
    const row1Right = item.location.trim() || (!showRow2 ? periodStr : "");

    blocks.push(
      createTwoColRow(
        [
          new TextRun({
            text: primaryTitle || "Posisi",
            bold: true,
            size: 20,
            font,
            color: "111111",
          }),
        ],
        row1Right
          ? [
              new TextRun({
                text: row1Right,
                size: 18,
                font,
                color: "4B5563",
              }),
            ]
          : [],
        showRow2 ? 10 : 30
      )
    );

    if (showRow2) {
      blocks.push(
        createTwoColRow(
          secondaryTitle
            ? [
                new TextRun({
                  text: secondaryTitle,
                  italics: true,
                  size: 19,
                  font,
                  color: "374151",
                }),
              ]
            : [],
          periodStr
            ? [
                new TextRun({
                  text: periodStr,
                  size: 18,
                  font,
                  color: "4B5563",
                }),
              ]
            : [],
          30
        )
      );
    }

    const bullets = item.highlights.filter((b) => b.trim().length > 0);
    for (const bullet of bullets) {
      blocks.push(createBulletParagraph(bullet, font));
    }

    blocks.push(
      new Paragraph({
        spacing: { before: 0, after: 60 },
        children: [],
      })
    );
  }

  return blocks;
}

export async function exportCVToDocx(cv: CVData): Promise<string> {
  const font = cv.template === "classic" ? "Georgia" : "Calibri";
  const headerAlign =
    cv.template === "classic" ? AlignmentType.CENTER : AlignmentType.LEFT;

  const {
    personalInfo,
    summary,
    experience,
    organization = [],
    projects,
    education,
    skills,
    certifications = [],
  } = cv;

  const children: Array<Paragraph | Table> = [];

  // Name Header (18pt bold)
  children.push(
    new Paragraph({
      alignment: headerAlign,
      spacing: { before: 0, after: 40 },
      children: [
        new TextRun({
          text: personalInfo.fullName || "Nama Lengkap",
          bold: true,
          size: 36, // 18pt
          font,
          color: "111111",
        }),
      ],
    })
  );

  // Headline
  if (personalInfo.headline.trim()) {
    children.push(
      new Paragraph({
        alignment: headerAlign,
        spacing: { before: 0, after: 40 },
        children: [
          new TextRun({
            text: personalInfo.headline.trim(),
            size: 20, // 10pt
            font,
            color: "374151",
          }),
        ],
      })
    );
  }

  // Contact Line (9.5pt separated by " | " with clickable ExternalHyperlinks)
  const contactSegments: Array<TextRun | ExternalHyperlink> = [];
  const pushContactPart = (node: TextRun | ExternalHyperlink) => {
    if (contactSegments.length > 0) {
      contactSegments.push(
        new TextRun({
          text: "  |  ",
          size: 19,
          font,
          color: "6B7280",
        })
      );
    }
    contactSegments.push(node);
  };

  if (personalInfo.location.trim()) {
    pushContactPart(
      new TextRun({
        text: personalInfo.location.trim(),
        size: 19,
        font,
        color: "374151",
      })
    );
  }
  if (personalInfo.phone.trim()) {
    pushContactPart(
      new TextRun({
        text: personalInfo.phone.trim(),
        size: 19,
        font,
        color: "374151",
      })
    );
  }
  if (personalInfo.email.trim()) {
    const email = personalInfo.email.trim();
    pushContactPart(
      new ExternalHyperlink({
        link: `mailto:${email}`,
        children: [
          new TextRun({
            text: email,
            size: 19,
            font,
            color: "111111",
            underline: {},
          }),
        ],
      })
    );
  }

  const linkUrls = [
    personalInfo.linkedinUrl,
    personalInfo.githubUrl,
    personalInfo.portfolioUrl,
  ];
  for (const rawUrl of linkUrls) {
    if (!rawUrl?.trim()) continue;
    const full = normalizeUrl(rawUrl);
    const label = formatDisplayUrl(rawUrl);
    pushContactPart(
      new ExternalHyperlink({
        link: full,
        children: [
          new TextRun({
            text: label,
            size: 19,
            font,
            color: "111111",
            underline: {},
          }),
        ],
      })
    );
  }

  if (contactSegments.length > 0) {
    children.push(
      new Paragraph({
        alignment: headerAlign,
        spacing: { before: 0, after: 100 },
        children: contactSegments,
      })
    );
  }

  // Sections in cv.sectionOrder
  for (const secId of cv.sectionOrder) {
    if (cv.hiddenSections.includes(secId)) continue;

    switch (secId) {
      case "summary":
        if (!summary.trim()) break;
        children.push(createSectionHeading(SECTION_TITLES.summary, font));
        children.push(
          new Paragraph({
            spacing: { before: 0, after: 80, line: 276 },
            children: [
              new TextRun({
                text: summary.trim(),
                size: 20,
                font,
                color: "1F2937",
              }),
            ],
          })
        );
        break;

      case "experience":
        if (experience.length === 0) break;
        children.push(createSectionHeading(SECTION_TITLES.experience, font));
        children.push(...buildExperienceBlocks(experience, font, false));
        break;

      case "organization":
        if (organization.length === 0) break;
        children.push(createSectionHeading(SECTION_TITLES.organization, font));
        children.push(...buildExperienceBlocks(organization, font, true));
        break;

      case "projects":
        if (projects.length === 0) break;
        children.push(createSectionHeading(SECTION_TITLES.projects, font));
        for (const proj of projects) {
          children.push(
            createTwoColRow(
              [
                new TextRun({
                  text: proj.name || "Proyek",
                  bold: true,
                  size: 20,
                  font,
                  color: "111111",
                }),
              ],
              proj.link?.trim()
                ? [
                    new ExternalHyperlink({
                      link: normalizeUrl(proj.link),
                      children: [
                        new TextRun({
                          text: formatDisplayUrl(proj.link),
                          size: 18,
                          font,
                          color: "111111",
                          underline: {},
                        }),
                      ],
                    }),
                  ]
                : [],
              proj.techStack.trim() ? 10 : 30
            )
          );
          if (proj.techStack.trim()) {
            children.push(
              new Paragraph({
                spacing: { before: 0, after: 30 },
                children: [
                  new TextRun({
                    text: proj.techStack.trim(),
                    italics: true,
                    size: 19,
                    font,
                    color: "374151",
                  }),
                ],
              })
            );
          }
          for (const bullet of proj.highlights.filter((b) => b.trim())) {
            children.push(createBulletParagraph(bullet, font));
          }
          children.push(
            new Paragraph({ spacing: { before: 0, after: 60 }, children: [] })
          );
        }
        break;

      case "education":
        if (education.length === 0) break;
        children.push(createSectionHeading(SECTION_TITLES.education, font));
        for (const edu of education) {
          children.push(
            createTwoColRow(
              [
                new TextRun({
                  text: edu.institution || "Institusi",
                  bold: true,
                  size: 20,
                  font,
                  color: "111111",
                }),
              ],
              edu.location.trim()
                ? [
                    new TextRun({
                      text: edu.location.trim(),
                      size: 18,
                      font,
                      color: "4B5563",
                    }),
                  ]
                : [],
              10
            )
          );
          if (edu.degree.trim() || edu.gpa?.trim() || edu.period.trim()) {
            const degreeText = `${edu.degree.trim()}${
              edu.gpa?.trim() ? ` · GPA ${edu.gpa.trim()}` : ""
            }`.trim();
            children.push(
              createTwoColRow(
                degreeText
                  ? [
                      new TextRun({
                        text: degreeText,
                        italics: true,
                        size: 19,
                        font,
                        color: "374151",
                      }),
                    ]
                  : [],
                edu.period.trim()
                  ? [
                      new TextRun({
                        text: edu.period.trim(),
                        size: 18,
                        font,
                        color: "4B5563",
                      }),
                    ]
                  : [],
                60
              )
            );
          }
        }
        break;

      case "skills":
        if (skills.length === 0) break;
        children.push(createSectionHeading(SECTION_TITLES.skills, font));
        for (const group of skills) {
          children.push(
            new Paragraph({
              spacing: { before: 0, after: 40, line: 270 },
              children: [
                new TextRun({
                  text: `${group.category || "Kategori"}: `,
                  bold: true,
                  size: 20,
                  font,
                  color: "111111",
                }),
                new TextRun({
                  text: group.items,
                  size: 20,
                  font,
                  color: "1F2937",
                }),
              ],
            })
          );
        }
        break;

      case "certifications":
        if (certifications.length === 0) break;
        children.push(
          createSectionHeading(SECTION_TITLES.certifications, font)
        );
        for (const cert of certifications) {
          children.push(
            createTwoColRow(
              [
                new TextRun({
                  text: cert.name || "Sertifikat",
                  bold: true,
                  size: 20,
                  font,
                  color: "111111",
                }),
              ],
              cert.date.trim()
                ? [
                    new TextRun({
                      text: cert.date.trim(),
                      size: 18,
                      font,
                      color: "4B5563",
                    }),
                  ]
                : [],
              10
            )
          );
          if (cert.issuer.trim() || cert.url?.trim()) {
            children.push(
              createTwoColRow(
                cert.issuer.trim()
                  ? [
                      new TextRun({
                        text: cert.issuer.trim(),
                        italics: true,
                        size: 19,
                        font,
                        color: "374151",
                      }),
                    ]
                  : [],
                cert.url?.trim()
                  ? [
                      new ExternalHyperlink({
                        link: normalizeUrl(cert.url),
                        children: [
                          new TextRun({
                            text: "Lihat Sertifikat ↗",
                            size: 18,
                            font,
                            color: "111111",
                            underline: {},
                          }),
                        ],
                      }),
                    ]
                  : [],
                60
              )
            );
          }
        }
        break;
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906, // A4 width in twips (210mm)
              height: 16838, // A4 height in twips (297mm)
            },
            margin: {
              top: 720, // ~12.7mm
              bottom: 720,
              left: 800, // ~14.1mm
              right: 800,
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const sanitizedName = (personalInfo.fullName || "ATSCraft")
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  const fileName = `CV_${sanitizedName || "ATSCraft"}_ATS.docx`;

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);

  return fileName;
}

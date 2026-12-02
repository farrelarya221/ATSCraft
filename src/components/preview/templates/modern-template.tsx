import { formatDisplayUrl, normalizeUrl } from "@/lib/utils";
import type { CVData, ExperienceItem, SectionId } from "@/types/cv";

interface TemplateProps {
  cv: CVData;
}

const SECTION_TITLES: Record<SectionId, string> = {
  summary: "Summary",
  experience: "Experience",
  organization: "Organizations",
  projects: "Projects",
  education: "Education",
  skills: "Technical Skills",
  certifications: "Certifications",
};

function renderExperienceBlock(item: ExperienceItem, preferRoleFirst = false) {
  const bullets = item.highlights.filter((b) => b.trim().length > 0);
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

  return (
    <div key={item.id} className="cv-item-block">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[9.5pt] font-bold text-[#111111]">
          {primaryTitle}
        </h3>
        {row1Right && (
          <span className="text-[8.5pt] tabular-nums text-[#4B5563] shrink-0">
            {row1Right}
          </span>
        )}
      </div>

      {showRow2 && (
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[9pt] italic text-[#374151]">{secondaryTitle}</p>
          {periodStr && (
            <span className="text-[8.5pt] tabular-nums text-[#4B5563] shrink-0">
              {periodStr}
            </span>
          )}
        </div>
      )}

      {bullets.length > 0 && (
        <ul className="list-disc pl-3.5 mt-[2.5px] space-y-[2.5px]">
          {bullets.map((bullet, idx) => (
            <li
              key={idx}
              className="text-[9.3pt] leading-[1.36] text-[#1F2937]"
            >
              {bullet}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ModernTemplate({ cv }: TemplateProps) {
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

  const contactItems: Array<{ label: string; href?: string }> = [];
  if (personalInfo.email.trim()) {
    contactItems.push({
      label: personalInfo.email.trim(),
      href: `mailto:${personalInfo.email.trim()}`,
    });
  }
  if (personalInfo.phone.trim()) {
    contactItems.push({ label: personalInfo.phone.trim() });
  }
  if (personalInfo.location.trim()) {
    contactItems.push({ label: personalInfo.location.trim() });
  }
  if (personalInfo.linkedinUrl?.trim()) {
    contactItems.push({
      label: formatDisplayUrl(personalInfo.linkedinUrl),
      href: normalizeUrl(personalInfo.linkedinUrl),
    });
  }
  if (personalInfo.githubUrl?.trim()) {
    contactItems.push({
      label: formatDisplayUrl(personalInfo.githubUrl),
      href: normalizeUrl(personalInfo.githubUrl),
    });
  }
  if (personalInfo.portfolioUrl?.trim()) {
    contactItems.push({
      label: formatDisplayUrl(personalInfo.portfolioUrl),
      href: normalizeUrl(personalInfo.portfolioUrl),
    });
  }

  const renderSection = (sectionId: SectionId) => {
    if (cv.hiddenSections.includes(sectionId)) return null;

    switch (sectionId) {
      case "summary":
        if (!summary.trim()) return null;
        return (
          <section key="summary" className="mt-[11px]">
            <h2 className="cv-section-heading text-[10pt] font-semibold uppercase tracking-[0.08em] text-[#111111] border-b-[0.75pt] border-[#18181B] pb-[2px] mb-[6px]">
              {SECTION_TITLES.summary}
            </h2>
            <p className="text-[9.3pt] leading-[1.36] text-[#1F2937]">
              {summary}
            </p>
          </section>
        );

      case "experience":
        if (experience.length === 0) return null;
        return (
          <section key="experience" className="mt-[11px]">
            <h2 className="cv-section-heading text-[10pt] font-semibold uppercase tracking-[0.08em] text-[#111111] border-b-[0.75pt] border-[#18181B] pb-[2px] mb-[6px]">
              {SECTION_TITLES.experience}
            </h2>
            <div className="space-y-[6.5px]">
              {experience.map((item) => renderExperienceBlock(item, false))}
            </div>
          </section>
        );

      case "organization":
        if (organization.length === 0) return null;
        return (
          <section key="organization" className="mt-[11px]">
            <h2 className="cv-section-heading text-[10pt] font-semibold uppercase tracking-[0.08em] text-[#111111] border-b-[0.75pt] border-[#18181B] pb-[2px] mb-[6px]">
              {SECTION_TITLES.organization}
            </h2>
            <div className="space-y-[6.5px]">
              {organization.map((item) => renderExperienceBlock(item, true))}
            </div>
          </section>
        );

      case "projects":
        if (projects.length === 0) return null;
        return (
          <section key="projects" className="mt-[11px]">
            <h2 className="cv-section-heading text-[10pt] font-semibold uppercase tracking-[0.08em] text-[#111111] border-b-[0.75pt] border-[#18181B] pb-[2px] mb-[6px]">
              {SECTION_TITLES.projects}
            </h2>
            <div className="space-y-[6.5px]">
              {projects.map((item) => {
                const bullets = item.highlights.filter((b) => b.trim().length > 0);
                return (
                  <div key={item.id} className="cv-item-block">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-[9.5pt] font-bold text-[#111111]">
                        {item.name || "Nama Proyek"}
                      </h3>
                      {item.link?.trim() && (
                        <span className="shrink-0">
                          <a
                            href={normalizeUrl(item.link)}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[8.5pt] text-[#4B5563] underline underline-offset-2"
                          >
                            {formatDisplayUrl(item.link)}
                          </a>
                        </span>
                      )}
                    </div>
                    {item.techStack.trim() && (
                      <p className="text-[9pt] italic text-[#374151]">
                        {item.techStack}
                      </p>
                    )}
                    {bullets.length > 0 && (
                      <ul className="list-disc pl-3.5 mt-[2.5px] space-y-[2.5px]">
                        {bullets.map((bullet, idx) => (
                          <li
                            key={idx}
                            className="text-[9.3pt] leading-[1.36] text-[#1F2937]"
                          >
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );

      case "education":
        if (education.length === 0) return null;
        return (
          <section key="education" className="mt-[11px]">
            <h2 className="cv-section-heading text-[10pt] font-semibold uppercase tracking-[0.08em] text-[#111111] border-b-[0.75pt] border-[#18181B] pb-[2px] mb-[6px]">
              {SECTION_TITLES.education}
            </h2>
            <div className="space-y-[5px]">
              {education.map((item) => (
                <div key={item.id} className="cv-item-block">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[9.5pt] font-bold text-[#111111]">
                      {item.institution || "Nama Institusi"}
                    </h3>
                    <span className="text-[8.5pt] text-[#4B5563] shrink-0">
                      {item.location}
                    </span>
                  </div>
                  {(item.degree.trim() || item.gpa?.trim() || item.period.trim()) && (
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-[9pt] italic text-[#374151]">
                        {item.degree}
                        {item.gpa?.trim() ? ` · GPA ${item.gpa.trim()}` : ""}
                      </p>
                      <span className="text-[8.5pt] tabular-nums text-[#4B5563] shrink-0">
                        {item.period}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        );

      case "skills":
        if (skills.length === 0) return null;
        return (
          <section key="skills" className="mt-[11px]">
            <h2 className="cv-section-heading text-[10pt] font-semibold uppercase tracking-[0.08em] text-[#111111] border-b-[0.75pt] border-[#18181B] pb-[2px] mb-[6px]">
              {SECTION_TITLES.skills}
            </h2>
            <div className="space-y-[2.5px]">
              {skills.map((group) => (
                <p
                  key={group.id}
                  className="cv-item-block text-[9.3pt] leading-[1.36] text-[#1F2937]"
                >
                  <span className="font-semibold text-[#111111]">
                    {group.category || "Kategori"}:{" "}
                  </span>
                  <span>{group.items}</span>
                </p>
              ))}
            </div>
          </section>
        );

      case "certifications":
        if (certifications.length === 0) return null;
        return (
          <section key="certifications" className="mt-[11px]">
            <h2 className="cv-section-heading text-[10pt] font-semibold uppercase tracking-[0.08em] text-[#111111] border-b-[0.75pt] border-[#18181B] pb-[2px] mb-[6px]">
              {SECTION_TITLES.certifications}
            </h2>
            <div className="space-y-[5px]">
              {certifications.map((cert) => (
                <div key={cert.id} className="cv-item-block">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[9.5pt] font-semibold text-[#111111]">
                      {cert.name || "Sertifikat"}
                    </p>
                    {cert.date.trim() && (
                      <span className="text-[8.5pt] tabular-nums text-[#4B5563] shrink-0">
                        {cert.date}
                      </span>
                    )}
                  </div>
                  {(cert.issuer.trim() || cert.url?.trim()) && (
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-[9pt] italic text-[#374151]">
                        {cert.issuer}
                      </p>
                      {cert.url?.trim() && (
                        <span className="shrink-0">
                          <a
                            href={normalizeUrl(cert.url)}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[8.5pt] text-[#111111] underline underline-offset-2"
                          >
                            Lihat Sertifikat ↗
                          </a>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
    }
  };

  return (
    <div className="font-cv-sans text-[#111111]">
      <header className="pb-[8px] border-b-[1.5pt] border-[#18181B]">
        <h1 className="text-[19.5pt] font-bold tracking-[-0.02em] leading-[1.12] text-[#111111]">
          {personalInfo.fullName || "Nama Lengkap Anda"}
        </h1>
        {personalInfo.headline.trim() && (
          <p className="text-[9.3pt] font-medium text-[#374151] mt-[2px]">
            {personalInfo.headline}
          </p>
        )}
        {contactItems.length > 0 && (
          <p className="mt-[4px] text-[8.75pt] leading-[1.32] text-[#4B5563] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            {contactItems.map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-neutral-300">
                    |
                  </span>
                )}
                {item.href ? (
                  <span>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-[#111111] hover:underline"
                    >
                      {item.label}
                    </a>
                  </span>
                ) : (
                  <span>{item.label}</span>
                )}
              </span>
            ))}
          </p>
        )}
      </header>

      <div>{cv.sectionOrder.map((sec) => renderSection(sec))}</div>
    </div>
  );
}

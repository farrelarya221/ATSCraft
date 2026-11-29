"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { QuickFixBanner } from "@/components/editor/quick-fix-banner";
import { Input } from "@/components/ui/input";
import { personalInfoSchema } from "@/lib/utils";
import { useCVStore } from "@/store/use-cv-store";
import type { PersonalInfo } from "@/types/cv";

export function PersonalInfoForm() {
  const personalInfo = useCVStore((s) => s.cv.personalInfo);
  const revision = useCVStore((s) => s.revision);
  const updatePersonalInfo = useCVStore((s) => s.updatePersonalInfo);

  const {
    register,
    reset,
    formState: { errors },
  } = useForm<PersonalInfo>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: personalInfo,
    mode: "onChange",
  });

  React.useEffect(() => {
    reset(personalInfo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revision]);

  const registerSynced = (field: keyof PersonalInfo) => {
    const reg = register(field);
    return {
      ...reg,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
        void reg.onChange(e);
        updatePersonalInfo({ [field]: e.target.value });
      },
    };
  };

  return (
    <div className="space-y-6">
      <QuickFixBanner checkIds={["contact", "links"]} />

      <div className="space-y-4">
        <div>
          <label
            htmlFor="cv-fullName"
            className="block text-xs font-medium text-muted-foreground mb-1.5"
          >
            Nama Lengkap
          </label>
          <Input
            id="cv-fullName"
            placeholder="mis. Raka Pratama"
            aria-invalid={Boolean(errors.fullName)}
            {...registerSynced("fullName")}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-destructive">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="cv-headline"
            className="block text-xs font-medium text-muted-foreground mb-1.5"
          >
            Headline / Role Target
          </label>
          <Input
            id="cv-headline"
            placeholder="mis. Frontend Developer — React, TypeScript & Next.js"
            aria-invalid={Boolean(errors.headline)}
            {...registerSynced("headline")}
          />
          {errors.headline && (
            <p className="mt-1 text-xs text-destructive">
              {errors.headline.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="cv-email"
              className="block text-xs font-medium text-muted-foreground mb-1.5"
            >
              Email
            </label>
            <Input
              id="cv-email"
              type="email"
              placeholder="nama@email.com"
              aria-invalid={Boolean(errors.email)}
              {...registerSynced("email")}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="cv-phone"
              className="block text-xs font-medium text-muted-foreground mb-1.5"
            >
              Nomor Telepon
            </label>
            <Input
              id="cv-phone"
              placeholder="+62 812-xxxx-xxxx"
              aria-invalid={Boolean(errors.phone)}
              {...registerSynced("phone")}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-destructive">
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="cv-location"
            className="block text-xs font-medium text-muted-foreground mb-1.5"
          >
            Lokasi / Domisili
          </label>
          <Input
            id="cv-location"
            placeholder="Jakarta Selatan, Indonesia"
            aria-invalid={Boolean(errors.location)}
            {...registerSynced("location")}
          />
          {errors.location && (
            <p className="mt-1 text-xs text-destructive">
              {errors.location.message}
            </p>
          )}
        </div>
      </div>

      {/* Professional Links */}
      <div className="pt-5 border-t border-border space-y-4">
        <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground">
          Tautan Profesional
        </p>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="cv-linkedin"
              className="block text-xs font-medium text-muted-foreground mb-1.5"
            >
              LinkedIn URL
            </label>
            <Input
              id="cv-linkedin"
              placeholder="https://linkedin.com/in/username"
              aria-invalid={Boolean(errors.linkedinUrl)}
              {...registerSynced("linkedinUrl")}
            />
            {errors.linkedinUrl && (
              <p className="mt-1 text-xs text-destructive">
                {errors.linkedinUrl.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="cv-github"
                className="block text-xs font-medium text-muted-foreground mb-1.5"
              >
                GitHub URL
              </label>
              <Input
                id="cv-github"
                placeholder="https://github.com/username"
                aria-invalid={Boolean(errors.githubUrl)}
                {...registerSynced("githubUrl")}
              />
              {errors.githubUrl && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.githubUrl.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cv-portfolio"
                className="block text-xs font-medium text-muted-foreground mb-1.5"
              >
                Portfolio URL
              </label>
              <Input
                id="cv-portfolio"
                placeholder="https://domainanda.dev"
                aria-invalid={Boolean(errors.portfolioUrl)}
                {...registerSynced("portfolioUrl")}
              />
              {errors.portfolioUrl && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.portfolioUrl.message}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

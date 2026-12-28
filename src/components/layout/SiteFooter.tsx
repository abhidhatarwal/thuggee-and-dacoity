"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SiteSettings } from "@/lib/types";
import { TddLogo } from "../ui/TddLogo";

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="w-full border-t-2 border-[#111111] bg-[#2C1E12] text-[#EDE7DB]">
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          {/* Institutional Identity */}
          <div className="flex min-w-0 items-center gap-3">
            <TddLogo variant="dark" compact src={settings.logoDarkUrl} />
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold tracking-[0.06em] sm:tracking-[0.08em] text-[#EDE7DB] uppercase break-words">
                {settings.siteTitle}
              </p>
              <p className="mt-0.5 text-xs italic text-[#CFC0A3]">
                {settings.tagline}
              </p>
            </div>
          </div>

          {/* Primary Institutional Actions */}
          <div className="grid w-full grid-cols-1 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-3">
            <Link
              href="/dispatch-registry"
              className="inline-flex w-full sm:w-auto items-center justify-center border border-[#EDE7DB] bg-[#EDE7DB] px-5 py-2.5 text-center text-xs font-bold tracking-[0.1em] text-[#111111] uppercase transition-colors hover:bg-[#DCD3C4]"
            >
              Dispatch Registry
            </Link>
            <Link
              href="/contact"
              className="inline-flex w-full sm:w-auto items-center justify-center border border-[#CFC0A3] bg-transparent px-5 py-2.5 text-center text-xs font-bold tracking-[0.1em] text-[#EDE7DB] uppercase transition-colors hover:border-[#EDE7DB] hover:bg-[#4A3522]"
            >
              Contact Us
            </Link>
          </div>
        </div>

        <div className="mt-5 flex flex-col items-start justify-between gap-3 border-t border-[#4A3522] pt-4 text-[11px] text-[#CFC0A3] sm:flex-row sm:items-center">
          <p className="leading-relaxed">
            © {new Date().getFullYear()} {settings.siteTitle} ({settings.siteAbbreviation}).
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/privacy-policy" className="hover:text-[#EDE7DB]">
              Privacy Policy
            </Link>
            <Link href="/terms-of-use" className="hover:text-[#EDE7DB]">
              Terms of Use
            </Link>
            <Link href="/disclaimer" className="hover:text-[#EDE7DB]">
              Disclaimer
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

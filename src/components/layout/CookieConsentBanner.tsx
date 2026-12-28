"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const CONSENT_KEY = "tdd_cookie_consent_v1";

export function CookieConsentBanner() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (!saved) setVisible(true);
    } catch {
      setVisible(false);
    }
  }, []);

  const accept = (mode: "essential" | "all") => {
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify({ mode, decidedAt: new Date().toISOString() }));
    } catch {
      // ignore storage errors
    }
    setVisible(false);
  };

  if (!visible || pathname?.startsWith("/admin")) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="no-print sticky bottom-0 z-50 w-full border-t border-[#8A7359] bg-[#2C1E12] px-4 py-3 text-[#EDE7DB] sm:px-6"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-[11px] sm:text-xs leading-relaxed text-[#DCD3C4]">
          <span className="font-bold text-[#EDE7DB] uppercase tracking-wider mr-2">Privacy &amp; Cookies:</span>
          TDD uses essential cookies for security and optional aggregated analytics.{" "}
          <Link href="/privacy-policy" className="underline hover:text-[#EDE7DB]">
            Privacy Policy
          </Link>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => accept("essential")}
            className="border border-[#8A7359] px-3 py-1.5 text-xs font-bold text-[#EDE7DB] hover:bg-[#4A3522]"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => accept("all")}
            className="border border-[#EDE7DB] bg-[#EDE7DB] px-3.5 py-1.5 text-xs font-bold text-[#111111] hover:bg-[#DCD3C4]"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}

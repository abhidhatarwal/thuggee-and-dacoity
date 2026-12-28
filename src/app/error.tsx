"use client";

import React from "react";
import Link from "next/link";

export default function GlobalErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="bg-[#EDE7DB] py-16 sm:py-24 text-[#111111]">
      <div className="mx-auto max-w-xl px-4 text-center space-y-4">
        <h1 className="text-2xl font-bold tracking-wider uppercase">
          Unable to Load Page
        </h1>
        <p className="text-xs sm:text-sm text-[#2C1E12]">
          An unexpected error occurred while processing this request.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="border border-[#2C1E12] bg-[#2C1E12] px-5 py-2.5 text-xs font-bold text-[#EDE7DB] uppercase hover:bg-[#111111]"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="border border-[#4A3522] bg-[#E4DDD0] px-5 py-2.5 text-xs font-bold text-[#111111] uppercase hover:bg-[#DCD3C4]"
          >
            Return Home
          </Link>
        </div>
      </div>
    </section>
  );
}

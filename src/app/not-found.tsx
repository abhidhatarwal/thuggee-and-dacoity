import React from "react";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <section className="bg-[#EDE7DB] py-16 sm:py-24 text-[#111111]">
      <div className="mx-auto max-w-2xl px-4 text-center">
        <p className="text-xs font-bold tracking-[0.2em] text-[#4A3522] uppercase">
          404 · Record Not Located
        </p>
        <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-wider text-[#111111] uppercase">
          Page Not Found
        </h1>
        <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#2C1E12]">
          The requested record or route has been moved, archived, or restricted.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="border border-[#2C1E12] bg-[#2C1E12] px-5 py-2.5 text-xs font-bold tracking-wider text-[#EDE7DB] uppercase hover:bg-[#111111]"
          >
            Return Home
          </Link>
          <Link
            href="/search"
            className="border border-[#4A3522] bg-[#E4DDD0] px-5 py-2.5 text-xs font-bold tracking-wider text-[#111111] uppercase hover:bg-[#DCD3C4]"
          >
            Search Archive
          </Link>
        </div>
      </div>
    </section>
  );
}

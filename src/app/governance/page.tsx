import React from "react";
import type { Metadata } from "next";
import { Download, FileText } from "lucide-react";
import { EditorialPageHeader } from "@/components/ui/EditorialPageHeader";
import { GOVERNANCE_DOCUMENTS } from "@/lib/data/governance-docs";

export const metadata: Metadata = {
  title: "Governance & Policy Archive",
  description:
    "Founding Charter, Mission & Vision, Statement of Independence, Organisational Structure, Code of Conduct, Research Ethics, Editorial, Corrections, Privacy, Terms, and Research Disclaimer of TDD.",
};

export const revalidate = 300;

export default function GovernanceArchivePage() {
  return (
    <div className="bg-[#EDE7DB] text-[#111111]">
      <EditorialPageHeader
        kicker="Institutional Custody"
        title="Governance & Policy Documents"
        description="Read TDD's twelve foundational governance charters, ethical frameworks, and legal notices online, or export individual Word (.docx) copies and the complete institutional bundle."
      >
        <div className="flex flex-wrap gap-3">
          <a
            href="/documents/TDD-Governance-Documents.zip"
            download="TDD-Governance-Documents.zip"
            className="inline-flex items-center gap-2 border border-[#2C1E12] bg-[#2C1E12] px-4 py-2 text-xs font-bold tracking-wider text-[#EDE7DB] uppercase hover:bg-[#111111]"
          >
            <Download className="h-3.5 w-3.5" />
            Download All 12 (.zip)
          </a>
        </div>
      </EditorialPageHeader>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
        {/* Document Index & Direct Export Directory */}
        <section className="border border-[#4A3522] bg-[#E4DDD0] p-5 sm:p-6">
          <h2 className="border-b border-[#2C1E12] pb-2 text-base font-bold tracking-wider text-[#111111] uppercase">
            Document Index &amp; Direct Downloads
          </h2>
          <div className="mt-4 divide-y divide-[#4A3522]/30">
            {GOVERNANCE_DOCUMENTS.map((doc) => (
              <div
                key={doc.docId}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-bold text-[#111111]">
                    <span className="mr-2 font-mono text-[#4A3522]">{doc.docId}</span>
                    <a href={`#${doc.slug}`} className="underline hover:text-[#4A3522]">
                      {doc.title}
                    </a>
                  </p>
                  <p className="mt-0.5 text-[#4A3522]">{doc.subtitle}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={`#${doc.slug}`}
                    className="border border-[#4A3522] bg-[#EDE7DB] px-2.5 py-1 text-[11px] font-bold text-[#111111] uppercase hover:bg-[#DCD3C4]"
                  >
                    Read
                  </a>
                  <a
                    href={`/documents/${doc.filename}`}
                    download={doc.filename}
                    className="inline-flex items-center gap-1 border border-[#2C1E12] bg-[#2C1E12] px-2.5 py-1 text-[11px] font-bold text-[#EDE7DB] uppercase hover:bg-[#111111]"
                  >
                    <Download className="h-3 w-3" /> .docx
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Full Readable Documents */}
        <div className="space-y-10">
          {GOVERNANCE_DOCUMENTS.map((doc) => (
            <article
              key={doc.docId}
              id={doc.slug}
              className="scroll-mt-24 border-2 border-[#2C1E12] bg-[#EDE7DB] p-5 sm:p-8 space-y-5"
            >
              <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[#2C1E12] pb-4">
                <div className="min-w-0 space-y-1">
                  <p className="text-[11px] font-bold tracking-wider text-[#4A3522] uppercase">
                    {doc.docId} · {doc.category}
                  </p>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#111111]">{doc.title}</h2>
                  <p className="text-xs italic text-[#4A3522]">{doc.subtitle}</p>
                  <p className="text-[11px] text-[#4A3522]">
                    <strong>Applies To:</strong> {doc.appliesTo}
                  </p>
                </div>
                <a
                  href={`/documents/${doc.filename}`}
                  download={doc.filename}
                  className="inline-flex shrink-0 items-center gap-1.5 border border-[#2C1E12] bg-[#E4DDD0] px-3 py-1.5 text-[11px] font-bold text-[#111111] uppercase hover:bg-[#2C1E12] hover:text-[#EDE7DB]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Export .docx
                </a>
              </header>

              {doc.callout && (
                <div className="border-l-2 border-[#2C1E12] bg-[#E4DDD0] p-4 text-xs leading-relaxed text-[#111111]">
                  {doc.calloutLabel && (
                    <p className="mb-1 text-[10px] font-bold tracking-wider text-[#4A3522] uppercase">
                      {doc.calloutLabel}
                    </p>
                  )}
                  <p className="whitespace-pre-line italic">{doc.callout}</p>
                </div>
              )}

              <div className="space-y-5">
                {doc.sections.map((sec) => (
                  <section key={sec.heading} className="space-y-2.5">
                    <h3 className="border-b border-[#4A3522]/40 pb-1 text-sm sm:text-base font-bold text-[#2C1E12]">
                      {sec.heading}
                    </h3>

                    {sec.blocks.map((block, bIdx) => {
                      if (block.type === "subheading") {
                        return (
                          <p key={bIdx} className="pt-1 text-xs font-bold tracking-wider text-[#4A3522] uppercase">
                            {block.text}
                          </p>
                        );
                      }
                      if (block.type === "paragraph") {
                        return (
                          <p key={bIdx} className="text-xs sm:text-sm leading-relaxed text-[#111111]">
                            {block.text}
                          </p>
                        );
                      }
                      if (block.type === "bullets") {
                        return (
                          <ul key={bIdx} className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm leading-relaxed text-[#111111]">
                            {block.items.map((item, iIdx) =>
                              Array.isArray(item) ? (
                                <li key={iIdx}>
                                  <strong className="text-[#2C1E12]">{item[0]}:</strong> {item[1]}
                                </li>
                              ) : (
                                <li key={iIdx}>{item}</li>
                              )
                            )}
                          </ul>
                        );
                      }
                      if (block.type === "table") {
                        return (
                          <div key={bIdx} className="overflow-x-auto border border-[#4A3522] bg-[#E4DDD0]">
                            <table className="w-full text-left text-xs">
                              <thead className="bg-[#2C1E12] text-[#EDE7DB] uppercase">
                                <tr>
                                  {block.headers.map((h) => (
                                    <th key={h} className="px-3 py-2 font-bold">
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#4A3522]/30">
                                {block.rows.map((row, rIdx) => (
                                  <tr key={rIdx} className="align-top">
                                    {row.map((cell, cIdx) => (
                                      <td
                                        key={cIdx}
                                        className={`px-3 py-2 whitespace-pre-line ${
                                          cIdx === 0 ? "font-bold text-[#2C1E12]" : "text-[#111111]"
                                        }`}
                                      >
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        );
                      }
                      return null;
                    })}
                  </section>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

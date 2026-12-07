import Link from "next/link";
import { ArrowLeft, ArrowUpRight, FileDown } from "lucide-react";
import { publicResume } from "@/data/resume";

export default function ResumePage() {
  return (
    <main className="flex min-h-dvh flex-col bg-[#141312] text-[#F2ECE2]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#171614]/90 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/[0.04] px-3.5 py-1.5 font-mono-archival text-[11px] text-[#F2ECE2] transition hover:border-[#E59C68]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Studio</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={publicResume.pdfPath}
            download
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C26D3A] px-4 py-1.5 font-mono-archival text-[11px] font-medium text-[#FAF8F4] transition hover:brightness-110"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download PDF</span>
          </a>
          <a
            href={publicResume.pdfPath}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/[0.04] px-4 py-1.5 font-mono-archival text-[11px] text-[#E6DFD3] transition hover:border-[#E59C68] hover:text-[#FAF6EE]"
          >
            <span>Open Original PDF</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </header>

      <div className="flex-1 p-3 sm:p-6">
        <iframe
          src={`${publicResume.pdfPath}#toolbar=0&view=FitH`}
          title={`${publicResume.name} Resume PDF`}
          className="mx-auto h-[calc(100dvh-5.5rem)] w-full max-w-4xl rounded-md border border-white/15 bg-white shadow-[0_28px_72px_rgba(0,0,0,0.6)]"
        />
      </div>
    </main>
  );
}

import { publicResume } from "@/data/resume";

export function PrintedResumeSheet() {
  return (
    <article className="material-resume relative mx-auto w-full max-w-2xl p-7 text-[#171614] sm:p-10">
      <a
        href={publicResume.pdfPath}
        download
        className="absolute right-6 top-5 rounded-full border border-[#171614]/20 bg-[#ECE5D9] px-3 py-1 font-mono-archival text-[11px] font-medium text-[#171614] shadow-sm transition hover:border-[#7D3E19] hover:text-[#7D3E19] print:hidden"
      >
        📎 Download PDF
      </a>

      <header className="border-b border-[#171614]/15 pb-4 pr-32 print:pr-0">
        <h3 className="text-xl font-bold tracking-[-0.02em] text-[#171614]">
          {publicResume.name}
        </h3>
        <p className="font-mono-archival mt-1 text-xs text-[#5E5A54]">
          {publicResume.headline} · {publicResume.location} · {publicResume.email}
        </p>
        <div className="font-mono-archival mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#7D3E19]">
          {publicResume.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[#7D3E19]/40 underline-offset-2 hover:decoration-[#7D3E19]"
            >
              {link.label}
            </a>
          ))}
        </div>
      </header>

      <div className="mt-5 space-y-5 text-xs leading-relaxed text-[#24211E]">
        <section>
          <h4 className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[#5E5A54]">
            Experience
          </h4>
          <div className="mt-2 space-y-2.5">
            {publicResume.experience.map((item) => (
              <div key={`${item.org}-${item.title}`}>
                <div className="flex flex-wrap justify-between gap-2 font-semibold text-[#171614]">
                  <span>
                    {item.title} — {item.org}
                  </span>
                  <span className="font-mono-archival font-normal text-[#5E5A54]">
                    {item.period}
                  </span>
                </div>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#24211E]">
                  {item.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h4 className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[#5E5A54]">
            Leadership &amp; Founding
          </h4>
          <div className="mt-2 space-y-2">
            {publicResume.leadership.map((item) => (
              <div key={`${item.org}-${item.title}`}>
                <div className="flex flex-wrap justify-between gap-2 font-semibold text-[#171614]">
                  <span>
                    {item.title} — {item.org}
                  </span>
                  <span className="font-mono-archival font-normal text-[#5E5A54]">
                    {item.period}
                  </span>
                </div>
                <p className="mt-0.5 text-[#24211E]">{item.highlights[0]}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h4 className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[#5E5A54]">
            Education
          </h4>
          <div className="mt-2 space-y-2">
            {publicResume.education.map((item) => (
              <div key={`${item.org}-${item.title}`}>
                <div className="flex flex-wrap justify-between gap-2 font-semibold text-[#171614]">
                  <span>
                    {item.title} — {item.org}
                  </span>
                  <span className="font-mono-archival font-normal text-[#5E5A54]">
                    {item.period}
                  </span>
                </div>
                <p className="mt-0.5 text-[#24211E]">{item.highlights[0]}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 border-t border-[#171614]/10 pt-3 sm:grid-cols-2">
          <div>
            <h4 className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[#5E5A54]">
              Honors
            </h4>
            <ul className="mt-1.5 space-y-0.5 text-[#24211E]">
              {publicResume.honors.map((h) => (
                <li key={h}>· {h}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-mono-archival text-[10px] uppercase tracking-[0.14em] text-[#5E5A54]">
              Stack &amp; Methods
            </h4>
            <div className="mt-1.5 space-y-1 text-[#24211E]">
              {publicResume.skills.map((s) => (
                <p key={s.category}>
                  <strong className="text-[#171614]">{s.category}:</strong> {s.items}
                </p>
              ))}
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}

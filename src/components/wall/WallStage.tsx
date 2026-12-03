import { communityClusters, personalPins } from "@/data/wall";
import { PhotoboothStrip } from "./PhotoboothStrip";
import { PersonalPin } from "./PersonalPin";

const tilts = [-1.8, 1.2, -1.1];

export function WallStage() {
  return (
    <section
      id="act-wall"
      className="material-wall relative overflow-hidden border-t border-[var(--border-hairline)] px-6 py-24 sm:px-12"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 120 140"
        className="pointer-events-none absolute -right-4 top-8 h-36 w-32 select-none text-[var(--ink-muted)] opacity-25"
        fill="none"
      >
        <path
          d="M108 8C86 38 72 68 58 124M84 36C66 34 52 24 44 10M74 64C54 62 40 54 30 42M66 92C48 92 34 86 24 76M90 50C102 44 110 34 114 22"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>

      <div className="mx-auto max-w-6xl">
        <div className="mb-12 max-w-xl">
          <p className="font-mono-archival text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            Act 02 · The Studio Wall · Co-Authors
          </p>
          <h2
            className="mt-2 font-semibold tracking-[-0.025em]"
            style={{ fontSize: "var(--type-h1)" }}
          >
            People &amp; Communities
          </h2>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            Tap any photobooth strip to lift it off the plaster and read the human story behind the
            numbers.
          </p>
        </div>

        <div className="flex snap-x snap-mandatory gap-8 overflow-x-auto px-2 pb-6 pt-4 md:grid md:grid-cols-3 md:items-start md:justify-items-center md:overflow-visible md:px-0">
          {communityClusters.map((cluster, i) => (
            <PhotoboothStrip key={cluster.id} cluster={cluster} tiltDeg={tilts[i] ?? 0} />
          ))}
        </div>

        {/* Ambient Personal World (outside main scroll flow) */}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-6 opacity-90">
          {personalPins.map((pin) => (
            <PersonalPin key={pin.id} item={pin} />
          ))}
        </div>
      </div>
    </section>
  );
}

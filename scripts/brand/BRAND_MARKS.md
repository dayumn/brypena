# Brand marks

Custom pixel wordmark for **Bryant Peña**, drawn as original SVG outlines.
No webfont is embedded, so each file works as an `<img>`, CSS background, or
inline SVG.

| File | Palette | Background |
| --- | --- | --- |
| `bryant-pena-blue.svg` | `#2060DF` / `#33373A` | light — closest to the reference |
| `bryant-pena-warm.svg` | `#C26D3A` / `#171614` | light — matches the studio palette |
| `bryant-pena-night.svg` | `#D98852` / `#F2ECE2` | dark |
| `bryant-pena-ransom.svg` | `#2060DF` / `#33373A` | light — cut-paper treatment |

`preview.png` shows all four side by side.

## Usage

```tsx
// Static asset
<img src="/brand/bryant-pena-warm.svg" alt="Bryant Peña" width={520} />
```

For inline SVG (so CSS can control color and sizing), paste the `<svg>` into a
component or read the file at build time.

Each SVG already carries `role="img"`, a `<title>`, and an `aria-label`, so an
`<img>` needs no extra alt text, though supplying one is fine.

For a theme-aware mark, inline the SVG and override the two fills with
`currentColor` / `var(--accent-brand)`.

## How it was made

1. **Skeleton** — Handjet (SIL OFL 1.1), sampled at weight 900 and the rounded
   pixel "element shape" axis.
2. **Reconstruction** — each glyph is sampled into its native 480-unit pixel
   grid, then the filled cells are unioned into clean polygon rings. This keeps
   the SVG to ~3–4 KB and makes fills, outlines, and patterns crisp.
3. **Composition** — mixed case (`BRYanT` / `Peña`), centered lockup, the second
   line sheared into an italic and given a hard drop shadow.
4. **Ransom variant** — the same paths with per-letter solid, outline, and
   diagonal-stripe treatments plus a small amount of jitter.

Regenerate with `scripts/brand/make-wordmark.mjs`.

## License

Glyph geometry is derived from **Handjet** by Rosetta / David Březina, released
under the SIL Open Font License 1.1. The OFL permits embedding and modifying
glyph outlines; the wordmark composition is original. The font file itself is
not redistributed in this repo (it is downloaded into an ignored cache when
regenerating).

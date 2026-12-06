# Wordmark generator

Builds the SVGs in `public/brand/` from the Handjet variable font.

```sh
cd scripts/brand
npm install
npm run fetch-font   # downloads Handjet into .cache/ (gitignored)
npm run build        # writes public/brand/*.svg
```

## How it works

Handjet is a pixel font, so we don't ship it — we turn its glyphs into clean
polygon outlines once, then hand-author the lockup.

1. `pixel.js` samples a glyph's variable instance (`wght`, `ELSH`, `ELGR`) and
   tests each native 480-unit cell centre against the glyph path. The result is
   a boolean pixel grid.
2. Filled cells are pushed through a polygon union (`polygon-clipping`) to get
   silhouette rings with holes, ready for `fill-rule="evenodd"`.
3. `make-wordmark.mjs` lays out each line, applies the italic shear, mixed case,
   optional hard shadow, and (for the ransom preset) per-letter solid / outline
   / stripe treatments.

## Knobs

Edit the `PRESETS` object in `make-wordmark.mjs`:

- `line1` / `line2` — casing is part of the design; keep it deliberate.
- `gap` — leading as a fraction of cap height (`0.2` is the faithful lockup).
- `tracking` — extra letter space in font units (`CELL` = 480).
- `t1` / `t2` — per-letter treatments: `solid`, `outline`, `diag`, `h`, `dot`,
  `check`.
- `shadow`, `shadowOpacity`, `shear`, `jitter`, `align`.

## License

Handjet: SIL Open Font License 1.1, Rosetta / David Březina. The OFL allows
modification and embedding of outlines. Keep the attribution comment in the
generated files.

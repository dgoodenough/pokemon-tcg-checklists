# Pokémon TCG Checklist Generator

**[Open the Collection Builder →](https://dgoodenough.github.io/pokemon-tcg-checklists/)**

I collect by theme: every Ampharos ever printed, every card a particular illustrator
drew. Useful groupings exist out there, but the thing I actually wanted didn't, a
one-click way to generate a printable visual guide showing exactly where each card
goes in my binder. So I built one.

**20,359 English cards across 173 sets.** Pick a Pokémon, an illustrator, or a set and the web page
builds a checklist, a binder layout, and a TCGplayer Mass Entry list for buying the cards.
Nothing to install.

## What it does

- **A checklist and binder guide for any theme.** A subset checklist plus a binder-grid
  layout that mirrors your physical pages, for any Pokémon, illustrator, or set. Print
  either one from the browser.
- **Closes the loop to buying.** A TCGplayer Mass Entry list turns the collection into a
  one-paste order. Tying together the pieces of collecting, what exists, what you
  have, and what to buy, is the real point.
- **Era-aware page breaks.** The layout leaves deliberate gaps in the grid so the
  binder's pages split cleanly between card eras. A small personal touch, and the
  part I'm happiest with, because it makes the printed pages feel right in hand.

I printed and used the sample checklists here to fill in my own collections, so it does the job.

## How it works

There are two versions. The **Collection Builder** in `docs/` runs entirely in the browser,
from one bundled catalog file. The original **PowerShell scripts** in `checklists/` made the three sample
collections (Ampharos, the illustrator Tomokazu Komiya, and Wailmer/Wailord) as PDFs, via Chrome headless.

```
docs/                            the web Collection Builder (GitHub Pages)
├── index.html, app.js           the page and the generator
├── style.css, tokens.css        styling
└── data/catalog.json            20,359 cards, 173 sets

checklists/                      the original scripts and samples
├── build_catalog.ps1            exports docs/data/catalog.json from the pricing database
├── generate.ps1                 card data for the three samples (API JSON → data.js)
├── build_grids.ps1              binder-grid layout generator (HTML → PDF)
├── build_komiya_massentry.ps1   TCGplayer Mass Entry list for the Komiya collection
├── <theme>/                     per-theme checklist.html + data.js
│                                (ampharos, komiya, wailmer_wailord)
├── grids/                       per-theme binder-grid HTML
├── symbols/                     Pokémon set-symbol icons (UI assets)
└── *_checklist.pdf,
    *_grid_pages.pdf             sample generated outputs
```

To run the Collection Builder locally:

```bash
python -m http.server -d docs 8000   # then open http://localhost:8000
```

`build_grids.ps1` runs from a clone, on Windows with Chrome installed. The other three scripts don't: they
read raw card dumps that aren't in the repo (third-party data, not mine to redistribute), and
`build_catalog.ps1` also needs the
[pokemon-tcg-pricing](https://github.com/dgoodenough/pokemon-tcg-pricing) database.

Built with HTML/CSS, JavaScript and PowerShell. Styled with [Ledger](https://github.com/dgoodenough/style).

## Data and caveats

- Card data comes from [pokemontcg.io](https://pokemontcg.io); Mass Entry names come from TCGplayer.
- The catalog is a snapshot. Its newest set was released in May 2026.
- Companion repo: **[pokemon-tcg-pricing](https://github.com/dgoodenough/pokemon-tcg-pricing)**, a
  DuckDB pricing and collection-analytics pipeline over the same card domain.
- Pokémon, the set symbols, and card data are © The Pokémon Company / Nintendo / Game
  Freak. This is a personal, non-commercial fan tool. The set-symbol images in
  `checklists/symbols/` are included solely as UI assets for rendering checklists.

## License

[MIT](LICENSE).

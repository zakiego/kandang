# Kandang site design

Where the design rules live:

- `docs/style/ui.md`: the look this site shares with the maintainer's other projects (tokens, type, header, footer, buttons, the landing page's section order).
- `docs/site-contract.md`: what is specific to this product's landing page and docs.
- `PRODUCT.md`: who it's for and the facts the UI must not contradict.

This file records design calls about Kandang as they're made. A rule that would hold for any project doesn't belong here.

## Decisions

- 2026-11-20, landing hero (agent's pick, not the owner's). Explore round 1 tried three heroes behind a picker. Stage: a dark framed stage with a looping run demo, where a `POST /v1/runs` request with a CSV goes into a gVisor box that starts in 28 ms, and a chart, an xlsx and stdout come back out. Blueprint: light paper with a technical drawing of the box and its walls labeled. Cage: poster type over cage bars with one giant rotating fact. The owner asked the agent to keep the variant closest to TASTE.md and the repo's decisions, so Stage was kept: it follows the Linear reference for marketing pages, gives the hero a framed stage with ornaments, a looping demo and a live number, and shows what the agent gets back from its own seat. Blueprint and Cage and the picker are deleted.
- 2026-11-25, default matplotlib chart style in the sandbox image (agent's pick, not the owner's). Three styles were rendered from the plain code a chat bot writes (bar, three lines, horizontal ranking, pie). A: light off-white, Inter, hairline grid, left title. B: dark Linear neutrals (`#0f1011`), the dataviz palette's dark steps. C: square, white, big phone-first type. The owner answered "Ok" without naming one, so B was kept: it follows the Linear reference in TASTE.md and Kandang's own dark look. It ships as `image/matplotlibrc` plus `image/sitecustomize.py` (narrower bars, clockwise pies with surface gaps) and static Inter TTFs.
- 2026-11-29, landing frame (agent's pick under the owner's parity brief). The landing takes the shared header, footer, credit line and closing pills from `docs/style/ui.md`, for parity with the maintainer's other sites. The headline, the hero visual, the mark and the three middle sections stay Kandang's own.
- 2026-11-29, social card title weight. `docs/style/ui.md` asks for the title at weight 500 in Inter. `apps/site/lib/og.tsx` loads no font, and `next/og` only bundles Geist Regular, so any weight renders the same. The source keeps `fontWeight: 600` until the card loads its own font, which is a separate change.

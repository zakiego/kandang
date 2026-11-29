# Kandang site: design contract

The contract for `apps/site`: the landing page and the docs. Written before building, and the finish gate checks against it. The shared look is in `docs/style/ui.md`. This file only holds what is specific to Kandang.

## Audience and task

Engineers building AI agents who want their agent to run code and make files without running it on their own machine.

Primary task: understand in one screen what Kandang is and why it's safe, then see the one endpoint.

## Category default and its opposite

- Default: a "sandbox for AI" SaaS landing with a purple gradient hero, a feature grid of six icon cards, a fake customer logo strip and "Start free".
- Predictable opposite: a README rendered as a page.
- Neither. Kandang's own idea is the pen: things go in, results come out, nothing else gets through the walls. The first screen shows one run from the agent's seat: code and a file go into a box, the box starts in milliseconds, a chart and a spreadsheet come back out, and an attempt to reach the network stays inside.

## Landing page shape

The section order is the one in `docs/style/ui.md`. For Kandang:

- Hero: the headline "A throwaway Linux box for your AI agent", one sentence, one pill to `/docs`, and the run demo in a framed stage.
- Middle: "What runs inside can’t get out" (the escape attempts and what stopped them, then the walls), "Small and quick" (four measured numbers), "One endpoint" (the request, what goes in and out, and the image's packages).
- Closing: "Kandang is Indonesian for a pen", its sentence, and two pills to `/docs` and `/docs/self-hosting`.

## Content rules

- One headline, one sentence, one visual, one call to action in the hero, and the two closing pills. Facts only: the measured numbers from the Mac mini M4 run and the limits that held. No invented customers, users, prices or numbers. No sign-up and no pricing.
- Public copy: no other people's names, home paths, internal hostnames or IPs, and no other projects of the author.

## Look

Follows `docs/style/ui.md`. Specific to Kandang:

- Its own (no dark mono, IBM Plex or isometric mascot), not borrowed from another site.

## Docs

- Dark only, like the landing.
- The docs use the landing's palette (`apps/site/app/globals.css`).

## States and sizes

Static page, so no loading or error states. Works at 390, 768, 1024 and 1440 wide. On a phone the copy comes first, and the run demo with its caption fits in one screen.

# AGENTS.md

Kandang: a throwaway Linux box for AI agents, running code in a gVisor sandbox with files in and files out. Your agent sends Python or bash plus some input files, and gets back stdout, stderr and whatever the code wrote to `/work/out`. Kandang never holds a secret. `README.md` and `apps/server/README.md` are the source of truth for scope and behavior. Read the section you're working on before writing code.

## Layout

```
apps/server   the Go server. Standard library only
apps/site     the website and docs (Next.js, Fumadocs)
image/        the sandbox image
deploy/       machine setup and deploy scripts
scripts/      the style check and the release script
docs/style/   the shared writing, code, ui and git rules
```

## Rules

- `apps/server` uses the Go standard library only. Don't add dependencies (`CONTRIBUTING.md`).
- Kandang never holds a secret. Anything that needs an API key stays in the agent, which fetches the data first and passes it in as a file (`README.md`).
- Runs have no network. The sandbox starts with `runsc run --network=none` (`README.md`).
- The integration tests need Linux, root, `runsc` and the rootfs. Unit tests run anywhere (`README.md`, `apps/server/README.md`).
- A change to the sandbox, its limits or the API updates `apps/site/content/docs` and `apps/server/README.md` in the same PR (`CONTRIBUTING.md`).

## Commands

```bash
pnpm install                              # site dependencies
pnpm dev:site                             # site at http://localhost:4895
cd apps/server && gofmt -l .              # should print nothing
cd apps/server && go vet ./...
cd apps/server && go test ./...           # unit tests, run anywhere without runsc
pnpm --filter @kandang/site typecheck
pnpm --filter @kandang/site test
pnpm --filter @kandang/site build
bash scripts/check-style.sh               # writing rules (pnpm check:style)
bash scripts/check-style.test.sh          # the style check's self-test
node scripts/release.ts check             # changelog and version agree
node scripts/release.ts suggest           # the next bump, read from Unreleased
bash scripts/docs-screenshots.sh           # remake the docs images in a throwaway OrbStack machine
```

CI (`.github/workflows/ci.yml`) runs the server, site and style checks on every push and PR.

In T3, `t3.json` declares Setup Worktree, Clean Worktree, Site dev, Test and Typecheck. Import the actions in Settings > Projects > Actions.

## Versions and changelog

- SemVer. The version lives only in the root `package.json` `"version"`. It is `0.0.0` until the first release, which is `0.1.0`.
- The changelog is `apps/site/content/docs/changelog.mdx` (https://kandang.zakiego.com/docs/changelog). Every user-visible PR adds one short line under `## Unreleased` in the same PR, ending with its PR link once the PR is open. `node scripts/release.ts check` fails when the changelog and the version disagree.
- A release is a PR from `release/vX.Y.Z`, opened with `node scripts/release.ts open <bump>`. Merging it is the maintainer's yes, and `node scripts/release.ts tag-merged` tags it after. Other PRs never bump the version. Never bump it by hand.
- `docs/style/git.md` has the full rules.

## Style

- `docs/style/writing.md`: every piece of text. `bash scripts/check-style.sh` checks it.
- `docs/style/code.md`: every code change.
- `docs/style/ui.md`: the public site's shared look.
- `docs/style/git.md`: branches, commits, pull requests, changelog entries and releases.
- `PRODUCT.md`, `DESIGN.md`, `docs/site-contract.md`: what is specific to this product.

In this repo:

- The server is Go standard library only, so it stays small and easy to audit.
- The site is dark only. There is no light theme to keep in sync.
- Docs images live in `apps/site/public/docs/`, because the static export only serves `public/`. They're named `docs-<page>-<what>.<ext>`, dark only.

## Skills

Repo workflows live in `.agents/skills/` (`.claude/skills` links there). Use them instead of improvising:

- `kandang-changelog`: add an Unreleased entry for a user-visible change.
- `kandang-release`: tag the merged release, open the next release PR.
- `kandang-pr`: checks and conventions before opening a PR against `main`.

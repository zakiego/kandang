# Contributing

Thanks for looking. Kandang is a personal project with one maintainer, so small, focused pull requests get reviewed fastest. For anything bigger than a bug fix, open an issue first so we can agree on the approach.

## Setup

- `apps/server`: the Go server. Standard library only, so please don't add dependencies.
- `image/`: the sandbox image.
- `deploy/`: machine setup and deploy scripts.
- `apps/site`: the website and docs (Next.js, Fumadocs).

You need Go (the version in `apps/server/go.mod`), Node 24 and pnpm (the version in `package.json`).

On macOS the server builds and its unit tests run, but it can't start a sandbox: `/health` answers 503 and every run gets `not_ready`. To run code, deploy to an OrbStack machine (see the README quick start).

## Before you open a PR

The server. `gofmt -l .` should print nothing:

```bash
cd apps/server
gofmt -l .
go vet ./...
go test ./...
cd ../..
```

The site:

```bash
pnpm install
pnpm --filter @kandang/site typecheck
pnpm --filter @kandang/site test
pnpm --filter @kandang/site build
```

Style and release:

```bash
bash scripts/check-style.sh
node scripts/release.ts check
```

CI runs these, plus golangci-lint and `go test -race` on the server and the style check's own self-test.

## Conventions

- Commits, branches, pull requests and changelog entries follow [docs/style/git.md](docs/style/git.md). In short: [Conventional Commits](https://www.conventionalcommits.org), one logical change per commit, and a change someone running Kandang would notice adds one line under `## Unreleased` in `apps/site/content/docs/changelog.mdx`.
- Text follows [docs/style/writing.md](docs/style/writing.md), code follows [docs/style/code.md](docs/style/code.md), and anything visible follows [docs/style/ui.md](docs/style/ui.md). `bash scripts/check-style.sh` checks the writing rules.
- Add or update tests for behavior changes.
- If a change touches the sandbox, its limits or the API, update the docs in `apps/site/content/docs` and the server README in the same PR.
- Don't put real names, phone numbers, emails or tokens in tests, fixtures or docs. Use placeholders that are plainly made up.

`AGENTS.md` has the full set of conventions.

## Security

Found a vulnerability? Don't open an issue or a pull request. Follow [SECURITY.md](SECURITY.md).

## Code of conduct

Taking part means following the [code of conduct](CODE_OF_CONDUCT.md).

## License

By contributing, you agree your work is released under the [MIT License](LICENSE).

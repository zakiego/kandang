# Kandang

A throwaway Linux box for AI agents: run code in a gVisor sandbox, files in, files out. Your agent sends Python or bash plus some input files. Kandang runs them in a fresh gVisor sandbox with no network and sends back stdout, stderr and whatever the code wrote to `/work/out`. Kandang never holds a secret.

## Users

Engineers building AI agents who want their agent to run code and make files without running it on their own machine.

## Surfaces

- API: `POST /v1/runs`, guarded by a bearer token, plus an unauthenticated `GET /health`.
- MCP server: `POST /mcp` (Streamable HTTP, stateless) with one `run` tool.
- CLI: `kandang check` verifies a host without writing anything.
- Public site (`apps/site`): the landing page at `/` and the docs under `/docs`. See `docs/site-contract.md`.

## Product truth

- Every run gets its own gVisor sandbox: no network, read-only root, non-root user (uid 10001), no capabilities.
- Hard caps per run: 1 GiB memory with no swap, one CPU, 256 host pids, 64 processes inside.
- Timeouts: 60 s by default, 300 s at most.
- Input and output files are base64 in JSON. Names are cut to a basename, and output symlinks are never followed.
- The queue: 2 runs at once, 10 waiting, then `429` with `Retry-After`.
- Kandang never holds a secret. Anything that needs an API key stays in the agent.

## Visual authority

No dashboard. The public site follows `docs/style/ui.md`.

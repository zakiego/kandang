# Security policy

Kandang runs untrusted code, so sandbox escapes and anything that gets past its limits matter a lot. Thanks for looking.

## Reporting a vulnerability

Please don't open a public issue. Report it privately through GitHub: go to the [Security tab](https://github.com/zakiego/kandang/security/advisories/new) and choose "Report a vulnerability". Only the maintainer sees the report.

Include what you found, how to reproduce it, and what an attacker could do with it. A proof of concept helps but isn't required. Add the Kandang and `runsc` versions (`GET /health` shows both).

Test against your own instance, not one someone else runs.

You'll get a reply within 7 days. Once a fix ships, the advisory is published with credit to you, unless you'd rather stay anonymous.

## Supported versions

Only the latest release gets security fixes. Until the first release is tagged, that's the latest commit on `main`. `GET /health` shows the version you run.

## Scope

In scope:

- Escaping the gVisor sandbox or reaching the host from inside a run
- Reaching the network from inside a run
- Getting around the memory, CPU, process, file size or timeout limits
- Reading or writing host files through input or output file names, symlinks or anything else
- Calling `POST /v1/runs` or `POST /mcp` without the token, or learning the token

Out of scope:

- Bugs in gVisor itself. Report those to the [gVisor project](https://github.com/google/gvisor/security).
- Denial of service by someone who already holds a valid token. The queue and the per-run limits are the defense there.
- The marketing site and docs, unless they expose something sensitive.

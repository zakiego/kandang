// Helper for scripts/docs-screenshots.sh. Runs on plain Node 24 (type stripping), no dependencies.
//
//   node scripts/docs-screenshots/helper.ts request <dir>
//       writes run.json, mcp.json, net.json and timeout.json, the four request bodies
//   node scripts/docs-screenshots/helper.ts extract <response.json> <out.png>
//       writes the returned revenue.png unchanged; fails when it's missing or the run failed
//   node scripts/docs-screenshots/helper.ts html <title> <command.txt> <response.json> <out.html> [<command.txt> <response.json>]...
//       renders the commands and their responses as a dark terminal window, base64 replaced
//
// Only made-up data goes in: sales.csv and chart.py next to this file.
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const here = fileURLToPath(new URL(".", import.meta.url))

function fail(msg: string): never {
  console.error(`docs-screenshots: ${msg}`)
  process.exit(1)
}

const writeJson = (path: string, value: unknown) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`)

function request(dir: string): void {
  const run = {
    language: "python",
    code: readFileSync(join(here, "chart.py"), "utf8"),
    files: [{ name: "sales.csv", content: readFileSync(join(here, "sales.csv")).toString("base64") }],
    timeoutSec: 60,
  }
  writeJson(join(dir, "run.json"), run)
  writeJson(join(dir, "mcp.json"), { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "run", arguments: run } })
  writeJson(join(dir, "net.json"), {
    language: "python",
    code: 'import socket; socket.create_connection(("1.1.1.1", 80), timeout=2)',
  })
  writeJson(join(dir, "timeout.json"), { language: "python", code: "while True: pass", timeoutSec: 1 })
}

type RunResponse = { exitCode?: number; files?: { name: string; content?: string }[] }

function extract(responsePath: string, outPath: string): void {
  const response = JSON.parse(readFileSync(responsePath, "utf8")) as RunResponse
  if (response.exitCode !== 0) fail(`the chart run exited with ${response.exitCode}`)
  const chart = response.files?.find((file) => file.name === "revenue.png")
  if (!chart?.content) fail("the response has no revenue.png")
  writeFileSync(outPath, Buffer.from(chart.content, "base64"))
}

// Fields that carry file contents as base64, in /v1/runs responses and MCP results.
const BASE64_KEYS = new Set(["content", "data", "blob"])

function hideBase64(value: unknown, key = ""): unknown {
  if (typeof value === "string") return BASE64_KEYS.has(key) ? `<base64, ${value.length} chars>` : value
  if (Array.isArray(value)) return value.map((item) => hideBase64(item))
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, hideBase64(v, k)]))
  }
  return value
}

const escapeHtml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")

// Colors copied from the site's palette (apps/site/app/globals.css, the --color-fd-* tokens),
// so the captures match the docs around them. The site is dark only.
const STYLE = `
  :root { --background: #08090a; --foreground: #f7f8f8; --muted: #0f1011; --muted-foreground: #8a8f98;
    --border: #23252a; --secondary: #141516; --ring: #5e6ad2; }
  * { box-sizing: border-box; margin: 0; }
  body { background: var(--background); padding: 24px; }
  .term { width: 760px; background: var(--muted); border: 1px solid var(--border); border-radius: 10px; overflow: hidden;
    font: 14px/1.55 ui-monospace, "SF Mono", Menlo, monospace; color: var(--foreground); }
  .bar { display: flex; align-items: center; gap: 8px; padding: 10px 14px; background: var(--secondary);
    border-bottom: 1px solid var(--border); }
  .dot { width: 11px; height: 11px; border-radius: 50%; background: var(--border); }
  .title { margin-left: 8px; color: var(--muted-foreground); font-size: 13px; }
  pre { padding: 16px 18px; white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; }
  .cmd { color: var(--foreground); }
  .prompt { color: var(--ring); }
  .out { color: var(--muted-foreground); }
`

function html(title: string, pairs: [string, string][], outPath: string): void {
  const blocks = pairs.map(([commandPath, responsePath]) => {
    const command = readFileSync(commandPath, "utf8").trimEnd()
    const response = JSON.stringify(hideBase64(JSON.parse(readFileSync(responsePath, "utf8"))), null, 2)
    const shown = command
      .split("\n")
      .map((line, i) => (i === 0 ? `<span class="prompt">$</span> ${escapeHtml(line)}` : escapeHtml(line)))
      .join("\n")
    return `<span class="cmd">${shown}</span>\n<span class="out">${escapeHtml(response)}</span>`
  })
  const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>${STYLE}</style></head>
<body><div class="term"><div class="bar"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span class="title">${escapeHtml(title)}</span></div>
<pre>${blocks.join("\n\n")}</pre></div></body></html>
`
  writeFileSync(outPath, page)
}

const [command, ...args] = process.argv.slice(2)
if (command === "request" && args.length === 1) request(args[0])
else if (command === "extract" && args.length === 2) extract(args[0], args[1])
else if (command === "html" && args.length >= 4 && args.length % 2 === 0) {
  const [title, firstCommand, firstResponse, outPath, ...rest] = args
  const pairs: [string, string][] = [[firstCommand, firstResponse]]
  for (let i = 0; i < rest.length; i += 2) pairs.push([rest[i], rest[i + 1]])
  html(title, pairs, outPath)
} else fail("usage: helper.ts request <dir> | extract <response.json> <out.png> | html <title> <command.txt> <response.json> <out.html> [<command.txt> <response.json>]...")

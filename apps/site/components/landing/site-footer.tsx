import { site } from "@/lib/site"

const LINK = "transition-colors duration-100 hover:text-fg"

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-10 text-[13px] text-muted sm:px-6 lg:px-8">
        <p>
          <span className="font-mono">{new URL(site.url).host}</span> · built by{" "}
          <a href="https://zakiego.com" className={LINK}>
            Zakiego
          </a>
        </p>
        <nav aria-label="Footer" className="flex items-center gap-5">
          <a href="/docs" className={LINK}>
            Docs
          </a>
          <a href="/docs/changelog" className={LINK}>
            Changelog
          </a>
          <a href="https://github.com/zakiego/kandang" className={LINK}>
            GitHub ↗
          </a>
        </nav>
      </div>
    </footer>
  )
}

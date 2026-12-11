import { createGetUrl, llms, loader } from "fumadocs-core/source"
import { metaSchema, pageSchema } from "fumadocs-core/source/schema"
import { defineDocs } from "fumadocs-mdx/macro"

const docs = defineDocs({
  dir: "content/docs",
  docs: {
    // fumadocs-mdx 16 loads pages lazily by default. The site is a static
    // export, so load every page up front and keep page.data.body and toc.
    async: false,
    schema: pageSchema,
    // llms.txt serves each page as Markdown, so keep the processed text.
    postprocess: { includeProcessedMarkdown: true },
  },
  meta: { schema: metaSchema },
})

export const source = loader({
  baseUrl: "/docs",
  source: docs.toFumadocsSource(),
})

// Not /api/search: a static export has no API routes, so the index ships as a file.
export const searchIndexRoute = "/search.json"

// Each docs page as Markdown for agents, indexed by /llms.txt.
export const docsContentRoute = "/llms.mdx/docs"

const getContentUrl = createGetUrl(docsContentRoute)

export function getPageMarkdownUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, "content.md"]
  return { segments, url: getContentUrl(segments, page.locale) }
}

export const docsLlms = llms(source, {
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText("processed")}`,
})

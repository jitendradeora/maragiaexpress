import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { JournalPage } from "@/components/InnerPages"
import JsonLd from "@/components/seo/JsonLd"
import {
  journalCategoryOptions,
  journalListingHref,
  readJournalQuery,
  selectArticles,
} from "@/lib/journal"
import { leadingParagraphs } from "@/lib/wp/html"
import { routes } from "@/lib/routes"
import { applyYoastSeo, createPageMetadata } from "@/lib/seo/metadata"
import { breadcrumbSchema, parseYoastSchema, webPageSchema } from "@/lib/seo/schema"
import { getCatalog, getCmsPage } from "@/lib/wp/content"

export const revalidate = 60

type ListingProps = {
  searchParams: Promise<{ categoria?: string | string[]; page?: string | string[] }>
}

function pageCopy(html: string) {
  const paragraphs = leadingParagraphs(html)
  return {
    intro: paragraphs[0] || "",
    paragraphs: paragraphs.slice(1),
  }
}

export async function generateMetadata({ searchParams }: ListingProps): Promise<Metadata> {
  const query = readJournalQuery(await searchParams)
  const page = await getCmsPage("diario")
  if (!page) {
    return createPageMetadata({
      title: "Diario",
      description: "Questa pagina non è stata trovata.",
      path: routes.journal,
      noIndex: true,
    })
  }
  const filtered = Boolean(query.category) || query.page > 1
  const { articles } = filtered ? await getCatalog() : { articles: [] }
  const category = journalCategoryOptions(articles).find((item) => item.slug === query.category)
  const title = query.page > 1
    ? `${category?.name || page.title}, pagina ${query.page}`
    : category?.name || page.title
  return applyYoastSeo(
    createPageMetadata({
      title,
      description: page.seoDescription || page.description,
      path: filtered ? journalListingHref(query.category, query.page) : page.path || routes.journal,
      image: page.ogImage || page.image || undefined,
      imageAlt: page.ogImageAlt || page.imageAlt || page.title,
      noIndex: filtered,
    }),
    filtered ? { ...page, seoTitle: title, canonical: "" } : page,
  )
}

export default async function Page({ searchParams }: ListingProps) {
  const query = readJournalQuery(await searchParams)
  const [{ articles }, cmsPage] = await Promise.all([getCatalog(), getCmsPage("diario")])
  if (!cmsPage) notFound()
  const categories = journalCategoryOptions(articles)
  const activeCategory = categories.some((category) => category.slug === query.category)
    ? query.category
    : ""
  const selection = selectArticles(articles, activeCategory, query.page)
  if (selection.outOfRange) notFound()
  if (activeCategory) redirect(journalListingHref(activeCategory, query.page))

  const copy = pageCopy(cmsPage.html)
  const eyebrow = cmsPage.excerpt && cmsPage.excerpt !== copy.intro ? cmsPage.excerpt : ""
  const schema = parseYoastSchema(cmsPage.schemaRaw)
  const title = cmsPage.seoTitle || cmsPage.title
  const description = cmsPage.seoDescription || cmsPage.description

  return (
    <>
      <JsonLd
        data={
          schema
            ? [schema]
            : [
                webPageSchema({
                  title,
                  description,
                  path: routes.journal,
                  type: "CollectionPage",
                }),
                breadcrumbSchema([
                  { name: "Home", path: "/" },
                  { name: cmsPage.title, path: routes.journal },
                ]),
              ]
        }
      />
      <JournalPage
        articles={selection.items}
        categories={categories}
        activeCategory={activeCategory}
        page={query.page}
        totalPages={selection.totalPages}
        document={{
          eyebrow,
          title: cmsPage.title,
          intro: copy.intro,
          paragraphs: copy.paragraphs,
          image: cmsPage.image,
          imageAlt: cmsPage.imageAlt || cmsPage.title,
        }}
      />
    </>
  )
}

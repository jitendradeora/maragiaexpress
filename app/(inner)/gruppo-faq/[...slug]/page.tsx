import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { FaqPage } from "@/components/InnerPages"
import JsonLd from "@/components/seo/JsonLd"
import { getStaticPage } from "@/data/pages"
import { routes } from "@/lib/routes"
import { applyYoastSeo, createPageMetadata } from "@/lib/seo/metadata"
import { breadcrumbSchema, faqPageSchema, structuredData, webPageSchema } from "@/lib/seo/schema"
import { describeArchive } from "@/lib/seo/archive-descriptions"
import { findIndexedTerm, getCatalog, getCmsPage, getContentIndex } from "@/lib/wp/content"

const fallback = getStaticPage(routes.faq)!

export const revalidate = 60
export const dynamicParams = true

type Props = { params: Promise<{ slug: string[] }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const path = `/gruppo-faq/${slug.join("/")}`
  const [page, index] = await Promise.all([getCmsPage("faq"), getContentIndex()])
  const term = findIndexedTerm(index.faqGroups, path)
  if (!term) {
    return createPageMetadata({
      title: "Gruppo non trovato",
      description: fallback.description,
      path,
      noIndex: true,
    })
  }
  const described = describeArchive(term)
  return applyYoastSeo(
    createPageMetadata({
      title: term.name,
      description: described.seoDescription || page?.description || fallback.description,
      path: term.path,
      image: page?.image || fallback.image,
      imageAlt: page?.imageAlt || term.name,
    }),
    described,
  )
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const path = `/gruppo-faq/${slug.join("/")}`
  const [page, catalog, index] = await Promise.all([
    getCmsPage("faq"),
    getCatalog(),
    getContentIndex(),
  ])
  const term = findIndexedTerm(index.faqGroups, path)
  if (!page || !term) notFound()
  const described = describeArchive(term)
  const visible = catalog.faqGroups.filter((group) => group.slug === term.slug)
  const faqs = visible.flatMap((group) => group.items)

  return (
    <>
      <JsonLd
        data={structuredData(described.seoDescription !== term.seoDescription ? "" : term.schemaRaw, [
          webPageSchema({
            title: term.seoTitle || term.name,
            description: described.seoDescription || page.description,
            path: term.path,
          }),
          faqPageSchema(faqs),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: page.title, path: routes.faq },
            { name: term.name, path: term.path },
          ]),
        ])}
      />
      <FaqPage
        title={page.title}
        groups={catalog.faqGroups}
        intro={page.description}
        activeGroup={term.slug}
        site={catalog.site}
      />
    </>
  )
}

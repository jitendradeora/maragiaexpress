import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ExperiencesPage } from "@/components/InnerPages"
import JsonLd from "@/components/seo/JsonLd"
import { experienceListingHref, readExperiencePage, selectExperiences } from "@/lib/experiences"
import { leadingParagraphs } from "@/lib/wp/html"
import { routes } from "@/lib/routes"
import { applyYoastSeo, createPageMetadata } from "@/lib/seo/metadata"
import { breadcrumbSchema, parseYoastSchema, webPageSchema } from "@/lib/seo/schema"
import { getCatalog, getCmsPage } from "@/lib/wp/content"

export const revalidate = 60

type ListingProps = {
  searchParams: Promise<{ page?: string | string[] }>
}

function pageCopy(html: string) {
  const paragraphs = leadingParagraphs(html)
  return {
    intro: paragraphs[0] || "",
    paragraphs: paragraphs.slice(1),
  }
}

export async function generateMetadata({ searchParams }: ListingProps): Promise<Metadata> {
  const pageNumber = readExperiencePage((await searchParams).page)
  const page = await getCmsPage("esperienze")
  if (!page) {
    return createPageMetadata({
      title: "Esperienze",
      description: "Questa pagina non è stata trovata.",
      path: routes.experiences,
      noIndex: true,
    })
  }
  const paged = pageNumber > 1
  const title = paged ? `${page.title}, pagina ${pageNumber}` : page.title
  return applyYoastSeo(
    createPageMetadata({
      title,
      description: page.seoDescription || page.description,
      path: paged ? experienceListingHref(pageNumber) : page.path || routes.experiences,
      image: page.ogImage || page.image || undefined,
      imageAlt: page.ogImageAlt || page.imageAlt || page.title,
      noIndex: paged,
    }),
    paged ? { ...page, seoTitle: title, canonical: "" } : page,
  )
}

export default async function Page({ searchParams }: ListingProps) {
  const pageNumber = readExperiencePage((await searchParams).page)
  const [{ experiences }, cmsPage] = await Promise.all([
    getCatalog(),
    getCmsPage("esperienze"),
  ])
  if (!cmsPage) notFound()
  const selection = selectExperiences(experiences, pageNumber)
  if (selection.outOfRange) notFound()

  const copy = pageCopy(cmsPage.html)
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
                  path: routes.experiences,
                  type: "CollectionPage",
                }),
                breadcrumbSchema([
                  { name: "Home", path: "/" },
                  { name: cmsPage.title, path: routes.experiences },
                ]),
              ]
        }
      />
      <ExperiencesPage
        experiences={selection.items}
        page={pageNumber}
        totalPages={selection.totalPages}
        document={{
          eyebrow: cmsPage.excerpt,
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

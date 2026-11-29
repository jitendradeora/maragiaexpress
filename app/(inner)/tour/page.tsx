import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { ToursPage } from "@/components/InnerPages"
import JsonLd from "@/components/seo/JsonLd"
import type { CmsPage } from "@/lib/content"
import { routes } from "@/lib/routes"
import { applyYoastSeo, createPageMetadata } from "@/lib/seo/metadata"
import { breadcrumbSchema, parseYoastSchema, webPageSchema } from "@/lib/seo/schema"
import { readTourQuery, selectTours, tourCategoryOptions, tourListingHref } from "@/lib/tours"
import { getCatalog, getCmsPage } from "@/lib/wp/content"
import { paragraphsFromHtml, plainText } from "@/lib/wp/html"

export const revalidate = 60

type ListingProps = {
  searchParams: Promise<{ categoria?: string | string[]; page?: string | string[] }>
}

function tourDocument(page: CmsPage) {
  const beforeHeading = page.html.split(/<h2>/i)[0] ?? ""
  const labelMatch = beforeHeading.match(/<h3>([\s\S]*?)<\/h3>/i)
  const introHtml = labelMatch ? beforeHeading.replace(labelMatch[0], "") : beforeHeading
  const introParagraphs = paragraphsFromHtml(introHtml)
  const section = page.sections[0]
  return {
    eyebrow: page.excerpt,
    title: page.title,
    intro: introParagraphs[0] || "",
    directoryEyebrow: labelMatch ? plainText(labelMatch[1] ?? "") : "",
    directoryTitle: section?.heading || "",
    directoryParagraphs: section?.paragraphs ?? introParagraphs.slice(1),
    image: page.image,
    imageAlt: page.imageAlt || page.title,
  }
}

export async function generateMetadata({ searchParams }: ListingProps): Promise<Metadata> {
  const query = readTourQuery(await searchParams)
  const page = await getCmsPage("tour")
  if (!page) {
    return createPageMetadata({
      title: "Tour",
      description: "Questa pagina non è stata trovata.",
      path: routes.tours,
      noIndex: true,
    })
  }
  const filtered = Boolean(query.category) || query.page > 1
  const { tours } = filtered ? await getCatalog() : { tours: [] }
  const category = tourCategoryOptions(tours).find((item) => item.slug === query.category)
  const title = query.page > 1
    ? `${category?.name || page.title}, pagina ${query.page}`
    : category?.name || page.title
  return applyYoastSeo(
    createPageMetadata({
      title,
      description: page.seoDescription || page.description,
      path: filtered ? tourListingHref(query.category, query.page) : page.path || routes.tours,
      image: page.ogImage || page.image || undefined,
      imageAlt: page.ogImageAlt || page.imageAlt || page.title,
      noIndex: filtered,
    }),
    filtered ? { ...page, seoTitle: title, canonical: "" } : page,
  )
}

export default async function Page({ searchParams }: ListingProps) {
  const query = readTourQuery(await searchParams)
  const [{ tours }, cmsPage] = await Promise.all([getCatalog(), getCmsPage("tour")])
  if (!cmsPage) notFound()
  const categories = tourCategoryOptions(tours)
  const activeCategory = categories.some((category) => category.slug === query.category)
    ? query.category
    : ""
  const selection = selectTours(tours, activeCategory, query.page)
  if (selection.outOfRange) notFound()
  if (activeCategory) redirect(tourListingHref(activeCategory, query.page))

  const document = tourDocument(cmsPage)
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
                  path: routes.tours,
                  type: "CollectionPage",
                }),
                breadcrumbSchema([
                  { name: "Home", path: "/" },
                  { name: cmsPage.title, path: routes.tours },
                ]),
              ]
        }
      />
      <ToursPage
        tours={selection.items}
        categories={categories}
        activeCategory={activeCategory}
        page={query.page}
        totalPages={selection.totalPages}
        document={document}
      />
    </>
  )
}

import type { Metadata } from "next"
import HomePage from "@/components/HomePage"
import JsonLd from "@/components/seo/JsonLd"
import { siteImages } from "@/data/site-images"
import { applyYoastSeo, createPageMetadata } from "@/lib/seo/metadata"
import { faqPageSchema, structuredData, webPageSchema } from "@/lib/seo/schema"
import { siteConfig } from "@/lib/site-config"
import type { FaqItem, HomeSeo, YoastMeta } from "@/lib/content"
import type { IndexedPage } from "@/lib/wp/content"
import { getCatalog, getHomepage, getPublishedPages } from "@/lib/wp/content"

export const dynamic = "force-dynamic"

function firstText(primary: string, fallback = "") {
  return primary.trim() || fallback.trim()
}

function homepageSeo(home: HomeSeo, page?: IndexedPage): YoastMeta {
  const ogImage = firstText(home.ogImage, page?.ogImage)
  const twitterImage = firstText(home.twitterImage, page?.twitterImage)
  return {
    seoTitle: firstText(home.seoTitle, page?.seoTitle),
    seoDescription: firstText(home.seoDescription, page?.seoDescription),
    focusKeyword: firstText(home.focusKeyword, page?.focusKeyword),
    keywords: page?.keywords ?? "",
    canonical: page?.canonical ?? "",
    noIndex: page?.noIndex ?? false,
    noFollow: page?.noFollow ?? false,
    ogTitle: firstText(home.ogTitle, page?.ogTitle),
    ogDescription: firstText(home.ogDescription, page?.ogDescription),
    ogImage,
    ogImageAlt: home.ogImage.trim() ? home.ogImageAlt : (page?.ogImageAlt ?? ""),
    twitterTitle: firstText(home.twitterTitle, page?.twitterTitle),
    twitterDescription: firstText(home.twitterDescription, page?.twitterDescription),
    twitterImage,
    twitterCard: page?.twitterCard ?? "",
    schemaRaw: page?.schemaRaw ?? "",
    modifiedAt: page?.modifiedAt ?? "",
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const [home, pages] = await Promise.all([getHomepage(), getPublishedPages()])
  const pageSeo = pages.find((page) => page.isFrontPage) ?? pages.find((page) => page.path === "/")
  const seo = homepageSeo(home.seo, pageSeo)
  const title = seo.seoTitle || siteConfig.name
  const description = seo.seoDescription || siteConfig.seoDescription
  const metadata = createPageMetadata({
    title,
    description,
    path: "/",
    image: seo.ogImage || siteImages.hero,
    imageAlt: seo.ogImageAlt || undefined,
  })
  metadata.title = { absolute: title }
  return applyYoastSeo(metadata, seo)
}

function bySlug<T extends { slug: string }>(items: T[], slugs: string[], fallback: T[]) {
  if (slugs.length === 0) return fallback
  const lookup = new Map(items.map((item) => [item.slug, item]))
  return slugs.flatMap((slug) => {
    const item = lookup.get(slug)
    return item ? [item] : []
  })
}

export default async function Page() {
  const [catalog, home, pages] = await Promise.all([getCatalog(), getHomepage(), getPublishedPages()])
  const pageSeo = pages.find((page) => page.isFrontPage) ?? pages.find((page) => page.path === "/")
  const homeSeo = homepageSeo(home.seo, pageSeo)
  const allFaqs = catalog.faqGroups.flatMap((group) => group.items)
  const faqs: FaqItem[] = bySlug(allFaqs, home.faq.slugs, allFaqs.slice(0, 4))
  const destinations = bySlug(
    catalog.destinations,
    home.destinations.slugs,
    catalog.destinations.filter((item) => item.region === "india").slice(0, 3),
  )
  const tours = bySlug(catalog.tours, home.tours.slugs, catalog.tours.slice(0, 6))
  const experiences = bySlug(
    catalog.experiences,
    home.experiences.slugs,
    catalog.experiences.slice(0, 4),
  )
  const title = homeSeo?.seoTitle || siteConfig.name
  const description = homeSeo?.seoDescription || siteConfig.seoDescription
  return (
    <>
      <JsonLd
        data={structuredData(homeSeo?.schemaRaw, [
          webPageSchema({
            title,
            description,
            path: "/",
          }),
          faqPageSchema(faqs),
        ])}
      />
      <HomePage
        links={catalog.menus.primary}
        footer={catalog.menus.footer}
        site={catalog.site}
        home={home}
        destinations={destinations}
        tours={tours}
        experiences={experiences}
        articles={catalog.articles}
        faqs={faqs}
      />
    </>
  )
}

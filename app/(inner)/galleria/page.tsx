import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { InnerHero } from "@/components/InnerPages"
import { PhotoGallery } from "@/components/PhotoGallery"
import JsonLd from "@/components/seo/JsonLd"
import { absoluteUrl, applyYoastSeo, createPageMetadata } from "@/lib/seo/metadata"
import { breadcrumbSchema, structuredData, webPageSchema } from "@/lib/seo/schema"
import { siteConfig } from "@/lib/site-config"
import { getGalleryPage } from "@/lib/wp/content"

export const revalidate = 60

const galleryDescription = "Fotografie dei viaggi, dei luoghi e degli incontri di Maragià Express."

function uniqueGalleryDescription(page: Awaited<ReturnType<typeof getGalleryPage>>) {
  const candidates = [page?.seoDescription, page?.description, page?.copy]
  for (const value of candidates) {
    const text = value?.trim() ?? ""
    if (text && text !== siteConfig.seoDescription) return text
  }
  return galleryDescription
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await getGalleryPage()
  const metadata = createPageMetadata({
    title: page?.seoTitle || page?.title || "Galleria",
    description: uniqueGalleryDescription(page),
    path: "/galleria",
    image: page?.image || page?.photos[0]?.src,
    imageAlt: page?.imageAlt || page?.title,
  })
  const applied = applyYoastSeo(metadata, page)
  const description = uniqueGalleryDescription(page)
  applied.description = description
  if (applied.openGraph) applied.openGraph.description = description
  if (applied.twitter) applied.twitter.description = description
  return applied
}

export default async function Page() {
  const page = await getGalleryPage()
  if (!page) notFound()
  return (
    <>
      <JsonLd
        data={structuredData(page.schemaRaw, [
          webPageSchema({
            title: page.seoTitle || page.title,
            description: uniqueGalleryDescription(page),
            path: "/galleria",
            type: "CollectionPage",
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: page.title, path: "/galleria" },
          ]),
          {
            "@type": "ImageGallery",
            name: page.heading || page.title,
            description: uniqueGalleryDescription(page),
            url: absoluteUrl("/galleria"),
            image: page.photos.map((photo) => ({
              "@type": "ImageObject",
              contentUrl: photo.src,
              name: photo.alt || page.title,
            })),
          },
        ])}
      />
      <InnerHero
        eyebrow={page.eyebrow}
        title={page.title}
        intro={page.copy || page.description}
        image={page.image || page.photos[0]?.src}
        imageAlt={page.imageAlt}
      />
      <section className="photo-gallery-intro">
        <div>
          <p className="inner-eyebrow">{page.eyebrow}</p>
          <h2>{page.heading}</h2>
        </div>
        {page.copy ? <p>{page.copy}</p> : null}
      </section>
      <PhotoGallery photos={page.photos} />
    </>
  )
}

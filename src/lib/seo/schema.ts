import type { FaqItem } from "@/lib/content"
import { siteConfig } from "@/lib/site-config"
import { siteImages } from "@/data/site-images"
import { absoluteUrl } from "./metadata"

const organizationId = `${siteConfig.url}/#organization`
const websiteId = `${siteConfig.url}/#website`

type BreadcrumbItem = {
  name: string
  path: string
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["TravelAgency", "Organization"],
    "@id": organizationId,
    name: siteConfig.name,
    legalName: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    email: siteConfig.email,
    telephone: siteConfig.phone,
    image: siteImages.og,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/mglogo.png"),
    },
    areaServed: [
      { "@type": "Country", name: "India" },
      { "@type": "Country", name: "Bhutan" },
      { "@type": "Country", name: "Nepal" },
      { "@type": "Country", name: "Sri Lanka" },
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Udaipur",
      addressRegion: "Rajasthan",
      addressCountry: "IN",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: siteConfig.email,
        telephone: siteConfig.phone,
        areaServed: "IN",
        availableLanguage: ["Italian", "English", "Hindi"],
      },
    ],
    sameAs: Object.values(siteConfig.socials),
  }
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId,
    url: siteConfig.url,
    name: siteConfig.name,
    description: siteConfig.seoDescription,
    publisher: { "@id": organizationId },
    inLanguage: "it-IT",
  }
}

export function webPageSchema({
  title,
  description,
  path,
  type = "WebPage",
}: {
  title: string
  description: string
  path: string
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage"
}) {
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name: title,
    description,
    isPartOf: { "@id": websiteId },
    about: { "@id": organizationId },
    inLanguage: "it-IT",
  }
}

export function schemaFromSettings(raw?: string) {
  return parseYoastSchema(raw) ?? [organizationSchema(), websiteSchema()]
}

export function structuredData(
  schemaRaw: string | undefined,
  fallback: Record<string, unknown> | Array<Record<string, unknown>>,
) {
  return parseYoastSchema(schemaRaw) ?? fallback
}

function canonicalPublicString(value: string) {
  if (!/^https?:\/\//i.test(value)) return value
  try {
    const url = new URL(value)
    const host = url.hostname.toLowerCase()
    if (host !== "maragiaexpress.com" && host !== "www.maragiaexpress.com") return value
    if (
      url.pathname.startsWith("/wp-content/") ||
      url.pathname.startsWith("/wp-json/") ||
      url.pathname === "/graphql"
    ) {
      return value
    }
    const site = new URL(siteConfig.url)
    url.protocol = "https:"
    url.hostname = site.hostname
    url.port = ""
    return url.toString()
  } catch {
    return value
  }
}

function rewritePublicUrls(value: unknown): unknown {
  if (typeof value === "string") return canonicalPublicString(value)
  if (Array.isArray(value)) return value.map(rewritePublicUrls)
  if (value && typeof value === "object") {
    const next: Record<string, unknown> = {}
    for (const [key, item] of Object.entries(value)) next[key] = rewritePublicUrls(item)
    return next
  }
  return value
}

export function parseYoastSchema(raw?: string) {
  const value = raw?.trim()
  if (!value) return null
  try {
    const parsed = JSON.parse(value) as unknown
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null
    const record = rewritePublicUrls(parsed) as Record<string, unknown>
    const graph = record["@graph"]
    if (Array.isArray(graph) && graph.length === 0) return null
    if (!record["@type"] && !Array.isArray(graph)) return null
    return record
  } catch {
    return null
  }
}

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export function faqPageSchema(faqs: readonly FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  }
}

export function touristTripSchema({
  name,
  description,
  path,
  image,
  category,
}: {
  name: string
  description: string
  path: string
  image: string
  category?: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "@id": `${absoluteUrl(path)}#trip`,
    name,
    description,
    url: absoluteUrl(path),
    image,
    touristType: category,
    provider: { "@id": organizationId },
    itinerary: {
      "@type": "ItemList",
      name: `Itinerario: ${name}`,
    },
  }
}

export function touristAttractionSchema({
  name,
  description,
  path,
  image,
}: {
  name: string
  description: string
  path: string
  image: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    "@id": `${absoluteUrl(path)}#destination`,
    name,
    description,
    url: absoluteUrl(path),
    image,
    touristType: "Viaggi culturali ed esperienziali",
  }
}

export function articleSchema({
  title,
  description,
  path,
  image,
  category,
  authorName,
  datePublished,
}: {
  title: string
  description: string
  path: string
  image: string
  category?: string
  authorName?: string
  datePublished?: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${absoluteUrl(path)}#article`,
    headline: title,
    description,
    image,
    url: absoluteUrl(path),
    datePublished: datePublished || undefined,
    author: authorName
      ? { "@type": "Person", name: authorName }
      : {
          "@type": "Organization",
          "@id": organizationId,
          name: siteConfig.name,
        },
    publisher: {
      "@type": "Organization",
      "@id": organizationId,
      name: siteConfig.name,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/mglogo.png"),
      },
    },
    mainEntityOfPage: absoluteUrl(path),
    articleSection: category,
    inLanguage: "it-IT",
  }
}

export function serviceSchema({
  name,
  description,
  path,
  image,
}: {
  name: string
  description: string
  path: string
  image: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absoluteUrl(path)}#service`,
    name,
    description,
    url: absoluteUrl(path),
    image,
    provider: { "@id": organizationId },
    areaServed: "India",
    serviceType: "Esperienza di viaggio",
  }
}

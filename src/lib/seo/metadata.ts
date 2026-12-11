import type { Metadata } from "next"
import { siteConfig } from "@/lib/site-config"
import { siteImages } from "@/data/site-images"

export type PageSeoInput = {
  title: string
  description: string
  path: string
  image?: string
  imageAlt?: string
  type?: "website" | "article"
  noIndex?: boolean
  keywords?: string[]
}

function siteOrigin(url: string) {
  const base = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "")
  const root = url.replace(/\/$/, "")
  if (base && root.endsWith(base)) return root.slice(0, -base.length) || root
  return root
}

export function absoluteUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`
  const base = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "")
  const prefixed =
    !base || normalized === base || normalized.startsWith(`${base}/`)
      ? normalized
      : `${base}${normalized}`
  return new URL(prefixed, `${siteOrigin(siteConfig.url)}/`).toString()
}

function socialTitle(title: string) {
  const brand = siteConfig.name
  const trimmed = title.trim()
  if (!trimmed || trimmed === brand || trimmed.endsWith(`| ${brand}`)) return trimmed || brand
  return `${trimmed} | ${brand}`
}

export function createPageMetadata({
  title,
  description,
  path,
  image = siteImages.og,
  imageAlt = `${siteConfig.name} — viaggi su misura in India`,
  type = "website",
  noIndex = false,
  keywords,
}: PageSeoInput): Metadata {
  const url = absoluteUrl(path)
  const sharedTitle = socialTitle(title)

  return {
    title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: url,
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type,
      url,
      title: sharedTitle,
      description,
      siteName: siteConfig.name,
      locale: "it_IT",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: sharedTitle,
      description,
      images: [image],
    },
  }
}

export type YoastMetadata = {
  seoTitle?: string
  focusKeyword?: string
  keywords?: string
  canonical?: string
  noIndex?: boolean
  noFollow?: boolean
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
  ogImageAlt?: string
  twitterTitle?: string
  twitterDescription?: string
  twitterImage?: string
  twitterCard?: string
  schemaRaw?: string
}

export function applyYoastSeo(metadata: Metadata, seo?: YoastMetadata | null) {
  if (!seo) return metadata
  const title = seo.seoTitle?.trim()
  const socialTitle = seo.ogTitle?.trim() || title
  if (title) metadata.title = { absolute: title }
  if (socialTitle) {
    if (metadata.openGraph) metadata.openGraph.title = socialTitle
    if (metadata.twitter) metadata.twitter.title = socialTitle
  }
  const socialDescription = seo.ogDescription?.trim()
  if (socialDescription) {
    if (metadata.openGraph) metadata.openGraph.description = socialDescription
    if (metadata.twitter) metadata.twitter.description = socialDescription
  }
  if (seo.ogImage) {
    if (metadata.openGraph) {
      metadata.openGraph.images = [{ url: seo.ogImage, alt: seo.ogImageAlt || socialTitle || "" }]
    }
    if (metadata.twitter && !seo.twitterImage) metadata.twitter.images = [seo.ogImage]
  }
  const twitterTitle = seo.twitterTitle?.trim()
  const twitterDescription = seo.twitterDescription?.trim()
  if (metadata.twitter && typeof metadata.twitter !== "string") {
    metadata.twitter = {
      ...metadata.twitter,
      title: twitterTitle || metadata.twitter.title,
      description: twitterDescription || metadata.twitter.description,
      images: seo.twitterImage ? [seo.twitterImage] : metadata.twitter.images,
      card:
        seo.twitterCard === "summary" || seo.twitterCard === "summary_large_image"
          ? seo.twitterCard
          : "summary_large_image",
    }
  }
  if (seo.canonical) {
    metadata.alternates = { ...metadata.alternates, canonical: seo.canonical }
    if (metadata.openGraph) metadata.openGraph.url = seo.canonical
  }
  const explicitKeywords = (seo.keywords ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean)
  if (explicitKeywords.length > 0) {
    const focus = seo.focusKeyword?.trim()
    metadata.keywords = [...new Set([...(focus ? [focus] : []), ...explicitKeywords])]
  }
  if (seo.noIndex || seo.noFollow) {
    const index = !seo.noIndex
    const follow = !seo.noFollow
    metadata.robots = {
      index,
      follow,
      googleBot: { index, follow },
    }
  }
  return metadata
}

export function applySeoTitle(metadata: Metadata, seoTitle?: string) {
  return applyYoastSeo(metadata, { seoTitle })
}

export const rootMetadata: Metadata = {
  metadataBase: new URL(`${siteOrigin(siteConfig.url)}/`),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.seoDescription,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "travel",
  keywords: [
    "viaggi in India",
    "viaggi su misura India",
    "tour Rajasthan",
    "Maragià Express",
    "agenzia di viaggi Udaipur",
    "tour culturali India",
    "viaggi organizzati India",
  ],
  alternates: {
    canonical: absoluteUrl("/"),
  },
  openGraph: {
    type: "website",
    url: siteConfig.url,
    title: siteConfig.name,
    description: siteConfig.seoDescription,
    siteName: siteConfig.name,
    locale: "it_IT",
    images: [
      {
        url: siteImages.og,
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} — viaggi su misura in India`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.seoDescription,
    images: [siteImages.og],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/favicon.svg" }],
  },
  verification: {},
}

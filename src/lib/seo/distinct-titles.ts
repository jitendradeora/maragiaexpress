import type { YoastMetadata } from "@/lib/seo/metadata"

const tourOfIndia = "Tour dell\u2019India | Maragi\u00e0 Express"
const hemisFestival = "La festa di Hemis | Maragi\u00e0 Express"

const replacements: Record<string, { from: string; to: string }> = {
  "/categoria-tour/tour-of-india": {
    from: tourOfIndia,
    to: "Itinerari del Tour dell\u2019India | Maragi\u00e0 Express",
  },
  "/tour/hemis-feast-adventure": {
    from: hemisFestival,
    to: "Avventura alla festa di Hemis | Maragi\u00e0 Express",
  },
}

export function withDistinctTitle<T extends YoastMetadata>(seo: T, path: string): T {
  const replacement = replacements[path]
  if (!replacement) return seo
  const current = seo.seoTitle?.trim() ?? ""
  if (current !== replacement.from) return seo
  const social = (value?: string) => {
    const trimmed = value?.trim() ?? ""
    if (!trimmed || trimmed === replacement.from) return replacement.to
    return trimmed
  }
  return {
    ...seo,
    seoTitle: replacement.to,
    ogTitle: social(seo.ogTitle),
    twitterTitle: social(seo.twitterTitle),
  }
}

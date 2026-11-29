import type { MetadataRoute } from "next"
import { siteConfig } from "@/lib/site-config"
import { wpQuery } from "@/lib/wp/client"

export const revalidate = 60

type RobotsSettings = {
  maragiaSeoSettings?: {
    robotsTxt?: string | null
  } | null
}

type Rule = {
  userAgent: string
  allow?: string | string[]
  disallow?: string | string[]
}

function rulesFromText(text: string): Rule[] {
  const groups: { userAgent: string; allow: string[]; disallow: string[] }[] = []
  let current: { userAgent: string; allow: string[]; disallow: string[] } | null = null

  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const separator = trimmed.indexOf(":")
    if (separator < 0) continue
    const key = trimmed.slice(0, separator).trim().toLowerCase()
    const value = trimmed.slice(separator + 1).trim()
    if (key === "user-agent") {
      current = { userAgent: value || "*", allow: [], disallow: [] }
      groups.push(current)
      continue
    }
    if (!current) continue
    if (key === "allow" && value) current.allow.push(value)
    if (key === "disallow" && value) current.disallow.push(value)
  }

  return groups
    .filter((group) => group.allow.length > 0 || group.disallow.length > 0 || group.userAgent)
    .map((group) => ({
      userAgent: group.userAgent,
      ...(group.allow.length > 0 ? { allow: group.allow } : {}),
      ...(group.disallow.length > 0 ? { disallow: group.disallow } : {}),
    }))
}

export default async function robots(): Promise<MetadataRoute.Robots> {
  const fallback: MetadataRoute.Robots = {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  }

  try {
    const data = await wpQuery<RobotsSettings>(`
      query SeoRobots {
        maragiaSeoSettings {
          robotsTxt
        }
      }
    `)
    const text = data.maragiaSeoSettings?.robotsTxt?.trim() ?? ""
    const rules = text ? rulesFromText(text) : []
    if (rules.length === 0) return fallback
    return {
      rules,
      sitemap: `${siteConfig.url}/sitemap.xml`,
      host: siteConfig.url,
    }
  } catch {
    return fallback
  }
}

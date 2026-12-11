function required(name: string, value: string | undefined) {
  const trimmed = value?.trim()
  if (!trimmed) {
    throw new Error(`Variabile d'ambiente mancante: ${name}`)
  }
  return trimmed
}

export const env = {
  wpGraphqlUrl: required("WP_GRAPHQL_URL", process.env.WP_GRAPHQL_URL),
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.maragiaexpress.com",
}

export const contentRevalidate = 60

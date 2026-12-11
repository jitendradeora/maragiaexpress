function publicSiteUrl() {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.maragiaexpress.com").replace(/\/$/, "")
  const base = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "")
  if (!base || configured.endsWith(base)) return configured
  return `${configured}${base}`
}

export const siteConfig = {
  name: "Maragià Express",
  url: publicSiteUrl(),
  description:
    "Agenzia di viaggi con sede in India che crea viaggi su misura tra cultura, patrimonio storico e avventura.",
  seoDescription:
    "Scopri viaggi su misura tra cultura, patrimonio, paesaggi e natura dell’India con Maragià Express, agenzia con sede a Udaipur, in Rajasthan.",
  email: "mail@maragiaexpress.com",
  phone: "+919784002880",
  phoneHref: "tel:+919784002880",
  phoneDisplay: "+91 97840 02880",
  location: "Udaipur, Rajasthan, India",
  socials: {
    facebook: "https://www.facebook.com/maragiaexpress/",
    instagram: "https://www.instagram.com/maragia_express",
    youtube: "https://www.youtube.com/@maragiaexpress",
    trustpilot: "https://www.trustpilot.com/review/maragiaexpress.com",
    google: "https://share.google/DU2mwJ6VaeM4vz7Pc",
  },
} as const

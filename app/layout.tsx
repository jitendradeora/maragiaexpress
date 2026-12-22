import type { Metadata, Viewport } from "next"
import { Suspense } from "react"
import { Cormorant_Garamond, Inter } from "next/font/google"
import Script from "next/script"
import Analytics from "@/components/Analytics"
import JsonLd from "@/components/seo/JsonLd"
import { rootMetadata } from "@/lib/seo/metadata"
import { schemaFromSettings } from "@/lib/seo/schema"
import { getSeoSettings } from "@/lib/wp/content"
import "./globals.css"

const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
})

const bodyFont = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
})

const gtmId = "GTM-TGZRR83X"

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSeoSettings()
  if (settings.keywords.length === 0) return rootMetadata
  return { ...rootMetadata, keywords: settings.keywords }
}

export const viewport: Viewport = {
  themeColor: "#183b32",
  width: "device-width",
  initialScale: 1,
}

async function SeoJsonLd() {
  const settings = await getSeoSettings()
  return <JsonLd data={schemaFromSettings(settings.schema)} />
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="it" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body>
        <Script id="translated-dom-guard" strategy="beforeInteractive">
          {`(function(){
  if (typeof Node !== "function") return;
  var removeChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function(child) {
    if (child.parentNode !== this) return child;
    return removeChild.call(this, child);
  };
  var insertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function(node, reference) {
    if (reference && reference.parentNode !== this) return node;
    return insertBefore.call(this, node, reference);
  };
})();`}
        </Script>
        <Script id="google-tag-manager" strategy="beforeInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${gtmId}');`}
        </Script>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <a className="skip-link" href="#main-content">
          Vai al contenuto principale
        </a>
        <Suspense fallback={null}>
          <SeoJsonLd />
          <Analytics />
        </Suspense>
        {children}
      </body>
    </html>
  )
}

import type { Metadata } from "next"
import { createPageMetadata } from "@/lib/seo/metadata"
import { withBasePath } from "@/lib/base-path"
import "./globals.css"

export const metadata: Metadata = createPageMetadata({
  title: "Pagina non trovata",
  description:
    "Questa pagina non è stata trovata. Torna su Maragià Express per continuare a scoprire i viaggi in India.",
  path: "/404",
  noIndex: true,
})

const links = [
  ["Destinazioni", "/destinazioni"],
  ["Tour", "/tour"],
  ["Esperienze", "/esperienze"],
  ["Su misura", "/tailor-made"],
  ["Chi siamo", "/about"],
  ["Diario", "/diario"],
  ["Contatti", "/contact"],
] as const

function href(path: string) {
  return withBasePath(path)
}

export function NotFoundDocument() {
  return (
    <html lang="it">
      <head>
        <title>Pagina non trovata | Maragià Express</title>
        <meta
          name="description"
          content="Questa pagina non è stata trovata. Torna su Maragià Express per continuare a scoprire i viaggi in India."
        />
        <meta name="robots" content="noindex, nofollow" />
      </head>
      <body>
        <div className="inner-site">
          <header className="inner-header">
            <a className="inner-brand" href={href("/")} aria-label="Maragià Express, home page">
              <img
                className="brand-logo"
                src={href("/mglogo.png")}
                alt="Maragià Express"
                width={200}
                height={200}
              />
              <b>
                MARAGIÀ <small>EXPRESS · INDIA</small>
              </b>
            </a>
            <nav className="inner-nav" aria-label="Navigazione principale">
              {links.map(([label, path]) => (
                <a href={href(path)} key={path}>
                  {label}
                </a>
              ))}
              <a className="inner-nav-cta" href={href("/tailor-made#enquiry")}>
                Organizza il tuo viaggio
              </a>
            </nav>
          </header>
          <div id="main-content">
            <main className="not-found">
              <p className="inner-eyebrow">404 · Viaggio interrotto</p>
              <h1>Questa strada non porta da nessuna parte, per ora.</h1>
              <p>
                Torna alla home page o continua a esplorare le destinazioni proposte da
                Maragià Express.
              </p>
              <a href={href("/")}>Torna alla home</a>
            </main>
          </div>
          <footer className="inner-footer">
            <div>
              <a className="inner-brand" href={href("/")} aria-label="Maragià Express, home page">
                <img
                  className="brand-logo"
                  src={href("/mglogo.png")}
                  alt="Maragià Express"
                  width={200}
                  height={200}
                />
                <b>
                  MARAGIÀ <small>EXPRESS · INDIA</small>
                </b>
              </a>
              <p>Maragià Express — scopri l’India a modo tuo.</p>
            </div>
            <div>
              <b>Esplora</b>
              {links.slice(0, 4).map(([label, path]) => (
                <a href={href(path)} key={path}>
                  {label}
                </a>
              ))}
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}

export default function NotFound() {
  return <NotFoundDocument />
}

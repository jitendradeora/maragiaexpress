import type { Metadata } from "next"
import { FeedbackForm } from "@/components/FeedbackForm"
import { createPageMetadata } from "@/lib/seo/metadata"
import { siteImages } from "@/data/site-images"

export const dynamic = "force-dynamic"

export const metadata: Metadata = createPageMetadata({
  title: "Questionario di soddisfazione",
  description:
    "Questionario privato post-viaggio di Maragià Express. Raccontaci com’è andata la tua esperienza.",
  path: "/feedback",
  image: siteImages.udaipur,
  noIndex: true,
})

type Props = {
  searchParams: Promise<{ token?: string }>
}

export default async function Page({ searchParams }: Props) {
  const token = (await searchParams).token?.trim() ?? ""
  return (
    <main className="feedback-page">
      <header className="feedback-simple-head">
        <p>MARAGIA EXPRESS</p>
        <h1>QUESTIONARIO DI SODDISFAZIONE POST-VIAGGIO</h1>
      </header>
      <FeedbackForm token={token} />
    </main>
  )
}

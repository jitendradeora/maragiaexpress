import { createHash } from "node:crypto"
import { NextResponse } from "next/server"
import { validateLead } from "@/lib/enquiry"
import { rateLimit } from "@/lib/rate-limit"
import { verifyTurnstile } from "@/lib/turnstile"
import { sendEnquiryThroughWordPress } from "@/lib/wordpress-mail"

export const dynamic = "force-dynamic"

const windowMs = 10 * 60 * 1000
const requestLimit = 20

function clientAddress(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  const address = forwarded || request.headers.get("x-real-ip")?.trim() || "unknown"
  return address.slice(0, 80)
}

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex").slice(0, 16)
}

export async function GET() {
  const siteKey = process.env.CLOUDFLARE_TURNSTILE_SITE_KEY?.trim() ?? ""
  return NextResponse.json({ siteKey })
}

export async function POST(request: Request) {
  const declaredLength = Number(request.headers.get("content-length") || 0)
  if (declaredLength > 12_000) {
    return NextResponse.json({ error: "Richiesta non valida." }, { status: 413 })
  }

  let raw = ""
  try {
    raw = await request.text()
  } catch {
    return NextResponse.json({ error: "Richiesta non valida." }, { status: 400 })
  }
  if (raw.length > 12_000) {
    return NextResponse.json({ error: "Richiesta non valida." }, { status: 413 })
  }

  let payload: unknown
  try {
    payload = JSON.parse(raw)
  } catch {
    return NextResponse.json({ error: "Richiesta non valida." }, { status: 400 })
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return NextResponse.json({ error: "Richiesta non valida." }, { status: 400 })
  }

  const address = clientAddress(request)
  if (!rateLimit(`ip:${digest(address)}`, requestLimit, windowMs)) {
    return NextResponse.json(
      { error: "Abbiamo già ricevuto diverse richieste. Attendi qualche minuto oppure scrivici via email." },
      { status: 429 },
    )
  }

  const input = payload as Record<string, unknown>
  if (typeof input.website === "string" && input.website.trim()) {
    return NextResponse.json({ saved: true })
  }

  const result = validateLead(input)
  if (!result.lead) {
    return NextResponse.json({ errors: result.errors }, { status: 400 })
  }

  const token = typeof input.turnstileToken === "string" ? input.turnstileToken.trim() : ""
  try {
    const verified = await verifyTurnstile(token, address)
    if (!verified.ok) {
      return NextResponse.json(
        {
          error: verified.reason === "missing"
            ? "Non riusciamo a verificare la richiesta. Riprova tra poco oppure scrivici via email."
            : "Conferma il controllo di sicurezza e invia di nuovo.",
        },
        { status: verified.reason === "missing" ? 503 : 400 },
      )
    }
  } catch {
    console.error("Turnstile verification failed")
    return NextResponse.json(
      { error: "Non riusciamo a verificare la richiesta. Riprova tra poco oppure scrivici via email." },
      { status: 502 },
    )
  }

  if (!rateLimit(`mail:${digest(result.lead.email.toLowerCase())}`, requestLimit, windowMs)) {
    return NextResponse.json(
      { error: "Abbiamo già ricevuto diverse richieste da questo indirizzo. Attendi qualche minuto oppure scrivici via email." },
      { status: 429 },
    )
  }

  const mailed = await sendEnquiryThroughWordPress(result.lead)
  if (!mailed.ok) {
    console.error("Enquiry email was not sent", mailed.status)
    if (mailed.errors) {
      return NextResponse.json({ errors: mailed.errors }, { status: 400 })
    }
    return NextResponse.json(
      { error: "Non riusciamo a inviare la richiesta. Riprova tra poco oppure scrivici via email." },
      { status: mailed.status === 429 ? 429 : mailed.status === 503 ? 503 : 502 },
    )
  }

  return NextResponse.json({ saved: true })
}

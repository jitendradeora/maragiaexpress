import { createHash } from "node:crypto"
import { NextResponse } from "next/server"
import { isFeedbackToken, validateFeedback } from "@/lib/feedback"
import { rateLimit } from "@/lib/rate-limit"
import { verifyTurnstile } from "@/lib/turnstile"
import { loadFeedbackInvite, submitFeedbackThroughWordPress } from "@/lib/wordpress-feedback"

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

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token")?.trim() ?? ""
  if (!isFeedbackToken(token)) {
    return NextResponse.json({ error: "Questo link per il feedback non è valido." }, { status: 400 })
  }

  const address = clientAddress(request)
  if (!rateLimit(`feedback-invite:${digest(address)}`, requestLimit, windowMs)) {
    return NextResponse.json({ error: "Attendi qualche minuto e riprova." }, { status: 429 })
  }

  const invite = await loadFeedbackInvite(token)
  if (!invite.ok) {
    const message =
      invite.state === "used"
        ? "Questo questionario è già stato inviato. Grazie."
        : invite.state === "expired"
          ? "Questo link per il feedback è scaduto."
          : "Questo link per il feedback non è valido."
    return NextResponse.json({ error: message, state: invite.state }, { status: invite.status === 503 ? 503 : 404 })
  }

  return NextResponse.json({ name: invite.name, email: invite.email })
}

export async function POST(request: Request) {
  const declaredLength = Number(request.headers.get("content-length") || 0)
  if (declaredLength > 16_000) {
    return NextResponse.json({ error: "Richiesta non valida." }, { status: 413 })
  }

  let raw = ""
  try {
    raw = await request.text()
  } catch {
    return NextResponse.json({ error: "Richiesta non valida." }, { status: 400 })
  }
  if (raw.length > 16_000) {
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
  if (!rateLimit(`feedback-ip:${digest(address)}`, requestLimit, windowMs)) {
    return NextResponse.json({ error: "Attendi qualche minuto e riprova." }, { status: 429 })
  }

  const input = payload as Record<string, unknown>
  if (typeof input.website === "string" && input.website.trim()) {
    return NextResponse.json({ saved: true })
  }

  const result = validateFeedback(input)
  if (!result.feedback) {
    return NextResponse.json({ errors: result.errors }, { status: 400 })
  }

  const turnstileToken = typeof input.turnstileToken === "string" ? input.turnstileToken.trim() : ""
  try {
    const verified = await verifyTurnstile(turnstileToken, address)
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

  const saved = await submitFeedbackThroughWordPress(result.feedback)
  if (!saved.ok) {
    if (saved.errors) {
      return NextResponse.json({ errors: saved.errors }, { status: 400 })
    }
    if (saved.used) {
      return NextResponse.json({ error: "Questo questionario è già stato inviato. Grazie." }, { status: 409 })
    }
    return NextResponse.json(
      { error: saved.error || "Non riusciamo a inviare il feedback. Riprova tra poco." },
      { status: saved.status === 403 ? 403 : saved.status === 503 ? 503 : 502 },
    )
  }

  return NextResponse.json({ saved: true })
}

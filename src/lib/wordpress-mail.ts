import type { LeadFields } from "@/lib/enquiry"
import { env } from "@/lib/env"

function emailEndpoint() {
  return env.wpGraphqlUrl.replace(/\/graphql\/?$/, "/wp-json/maragia/v1/enquiry-email")
}

export async function sendEnquiryThroughWordPress(lead: LeadFields) {
  const secret = process.env.LEADS_SECRET?.trim()
  if (!secret) return { ok: false as const, status: 503, error: "" }

  let response: Response
  try {
    response = await fetch(emailEndpoint(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Maragia-Leads-Key": secret,
      },
      body: JSON.stringify(lead),
      cache: "no-store",
    })
  } catch {
    return { ok: false as const, status: 502, error: "" }
  }

  let body: { errors?: Record<string, string>; error?: string; data?: { fields?: Record<string, string> } } = {}
  try {
    body = (await response.json()) as typeof body
  } catch {
    body = {}
  }
  if (response.ok) return { ok: true as const, status: response.status }
  const fields = body.data?.fields ?? body.errors
  return {
    ok: false as const,
    status: response.status,
    error: body.error ?? "",
    errors: fields && Object.keys(fields).length > 0 ? fields : undefined,
  }
}

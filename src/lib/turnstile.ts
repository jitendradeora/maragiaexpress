export async function verifyTurnstile(token: string, remoteIp: string) {
  const secret = process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY?.trim()
  if (!secret) return { ok: false as const, reason: "missing" as const }
  if (!token || token.length > 2048) return { ok: false as const, reason: "invalid" as const }

  const body = new URLSearchParams({ secret, response: token })
  if (remoteIp && remoteIp !== "unknown") body.set("remoteip", remoteIp)

  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  })
  if (!response.ok) return { ok: false as const, reason: "rejected" as const }

  const data = (await response.json()) as { success?: boolean }
  if (data.success === true) return { ok: true as const }
  return { ok: false as const, reason: "rejected" as const }
}

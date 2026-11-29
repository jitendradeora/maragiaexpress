const inbox = "info@maragiaexpress.com"
const endpoint = "https://api.brevo.com/v3/smtp/email"

export async function sendEnquiryEmail(message: {
  subject: string
  text: string
  replyTo: string
  replyName: string
}) {
  const apiKey = process.env.BREVO_API_KEY?.trim()
  if (!apiKey || apiKey.startsWith("xkeysib-your")) {
    return { ok: false as const, reason: "missing" as const }
  }

  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || inbox
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || "Maragià Express"
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: inbox, name: "Maragià Express" }],
      replyTo: { email: message.replyTo, name: message.replyName },
      subject: message.subject,
      textContent: message.text,
    }),
    cache: "no-store",
  })

  if (!response.ok) {
    return { ok: false as const, reason: "rejected" as const, status: response.status }
  }
  return { ok: true as const }
}

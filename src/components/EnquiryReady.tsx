"use client"

import { siteConfig } from "@/lib/site-config"
import { useScrollIntoViewOnMount } from "./FormSubmitFeedback"

export function enquiryMailto(subject: string, body: string, email: string = siteConfig.email) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export function EnquiryReceived({
  email,
  onAgain,
}: {
  email: string
  onAgain: () => void
}) {
  const messageRef = useScrollIntoViewOnMount<HTMLDivElement>()

  return (
    <div
      className="enquiry-ready"
      role="status"
      aria-live="polite"
      tabIndex={-1}
      ref={messageRef}
    >
      <p className="inner-eyebrow">Richiesta ricevuta</p>
      <h3>Grazie. Il team ha ricevuto la tua richiesta.</h3>
      <p>
        Ti risponderemo a {email}. Questa richiesta non è una prenotazione: il
        viaggio è confermato solo con una proposta scritta.
      </p>
      <div className="enquiry-ready-actions">
        <button type="button" className="secondary" onClick={onAgain}>
          Invia un’altra richiesta
        </button>
      </div>
    </div>
  )
}

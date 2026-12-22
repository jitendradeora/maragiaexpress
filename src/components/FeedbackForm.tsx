"use client"

import { useEffect, useState } from "react"
import { DateRangeField } from "./DateRangeField"
import { FormSubmitLabel, paintPendingState, useScrollIntoViewOnMount } from "./FormSubmitFeedback"
import { TurnstileField } from "./TurnstileField"
import { withBasePath } from "@/lib/base-path"
import { feedbackQuestions, feedbackRatings, validateFeedback } from "@/lib/feedback"
import { feedbackMaxDate, feedbackMinDate } from "@/lib/travel-dates"

type InviteState = "loading" | "ready" | "invalid" | "used" | "expired" | "missing"

function FeedbackThanks() {
  const thanksRef = useScrollIntoViewOnMount<HTMLDivElement>()
  return (
    <div className="enquiry-ready" role="status" aria-live="polite" tabIndex={-1} ref={thanksRef}>
      <p className="inner-eyebrow">Feedback ricevuto</p>
      <h2>Grazie di cuore per aver viaggiato con Maragià Express!</h2>
      <p>Speriamo di rivederti presto. La tua opinione ci aiuta a migliorare i nostri servizi.</p>
    </div>
  )
}

export function FeedbackForm({ token }: { token: string }) {
  const [invite, setInvite] = useState<InviteState>(token ? "loading" : "missing")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState("")
  const [pending, setPending] = useState(false)
  const [saved, setSaved] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState("")
  const [turnstileReset, setTurnstileReset] = useState(0)

  useEffect(() => {
    if (!token) {
      setInvite("missing")
      return
    }
    let cancelled = false
    async function load() {
      try {
        const response = await fetch(withBasePath(`/api/feedback?token=${encodeURIComponent(token)}`), {
          cache: "no-store",
        })
        const payload = (await response.json()) as {
          name?: string
          email?: string
          error?: string
          state?: string
        }
        if (cancelled) return
        if (!response.ok) {
          setInvite(payload.state === "used" || payload.state === "expired" ? payload.state : "invalid")
          setFormError(payload.error || "Questo link per il feedback non è valido.")
          return
        }
        setName(payload.name ?? "")
        setEmail(payload.email ?? "")
        setInvite("ready")
      } catch {
        if (!cancelled) {
          setInvite("invalid")
          setFormError("Non riusciamo ad aprire il questionario. Riprova tra poco.")
        }
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [token])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || invite !== "ready") return
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    if (!turnstileToken) {
      setFormError("Conferma il controllo di sicurezza prima di inviare.")
      return
    }
    const checked = validateFeedback({ ...data, token })
    if (!checked.feedback) {
      setErrors(checked.errors)
      setFormError("Controlla i campi evidenziati.")
      return
    }
    setPending(true)
    setFormError("")
    setErrors({})
    await paintPendingState()
    try {
      const response = await fetch(withBasePath("/api/feedback"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, token, turnstileToken }),
      })
      const payload = (await response.json()) as {
        saved?: boolean
        error?: string
        errors?: Record<string, string>
      }
      if (!response.ok || !payload.saved) {
        setErrors(payload.errors ?? {})
        setFormError(payload.error || "Controlla i campi evidenziati.")
        setTurnstileToken("")
        setTurnstileReset((value) => value + 1)
        return
      }
      setSaved(true)
    } catch {
      setFormError("Non riusciamo a inviare il feedback. Riprova tra poco.")
      setTurnstileToken("")
      setTurnstileReset((value) => value + 1)
    } finally {
      setPending(false)
    }
  }

  if (saved) return <FeedbackThanks />

  if (invite !== "ready") {
    return (
      <div className="feedback-status" role="status">
        {invite === "loading" ? (
          <p>Stiamo aprendo il questionario…</p>
        ) : (
          <p>{formError || "Apri il questionario dal link ricevuto via email."}</p>
        )}
      </div>
    )
  }

  return (
    <form className="inner-form feedback-form" onSubmit={submit} noValidate>
      <p className="inner-form-note">I campi con * sono obbligatori, comprese tutte le valutazioni e il commento finale. Le note sono facoltative. Puoi modificare nome ed email prima di inviare.</p>
      <div className="hp-field" aria-hidden="true">
        <label>
          Sito web
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <fieldset>
        <legend>I tuoi dati</legend>
        <div className="inner-field-row">
          <label>
            Nome e cognome *
            <input
              name="name"
              required
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={errors.name ? true : undefined}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </label>
          <label>
            Indirizzo email *
            <input
              name="email"
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={errors.email ? true : undefined}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </label>
        </div>
        <div className="inner-field-row">
          <label>
            Itinerario / Destinazione *
            <input name="destination" required aria-invalid={errors.destination ? true : undefined} />
            {errors.destination && <span className="field-error">{errors.destination}</span>}
          </label>
          <label>
            Date del viaggio *
            <DateRangeField
              required
              invalid={Boolean(errors.dates)}
              minDate={feedbackMinDate()}
              maxDate={feedbackMaxDate()}
            />
            {errors.dates && <span className="field-error">{errors.dates}</span>}
          </label>
        </div>
      </fieldset>
      {feedbackQuestions.map((question, index) => (
        <fieldset key={question.key}>
          <legend>
            {index + 1}. {question.label} *
          </legend>
          <div className="feedback-ratings" role="radiogroup" aria-required="true" aria-label={question.label} aria-invalid={errors[question.key] ? true : undefined}>
            {feedbackRatings.map((rating) => (
              <label key={rating.value} className="feedback-rating">
                <input type="radio" name={question.key} value={rating.value} required />
                <span>{rating.label}</span>
              </label>
            ))}
          </div>
          {errors[question.key] && <span className="field-error">{errors[question.key]}</span>}
          <label>
            Note / Remark
            <textarea name={`${question.key}Remark`} rows={3} />
          </label>
        </fieldset>
      ))}
      <fieldset>
        <legend>Commento finale *</legend>
        <label>
          Commento finale e suggerimenti per il nostro ufficio *
          <textarea name="finalComments" rows={5} required aria-invalid={errors.finalComments ? true : undefined} />
          {errors.finalComments && <span className="field-error">{errors.finalComments}</span>}
        </label>
      </fieldset>
      <TurnstileField resetKey={turnstileReset} onToken={setTurnstileToken} />
      {formError && (
        <p className="form-error form-error-action" role="alert">
          {formError}
        </p>
      )}
      <button type="submit" disabled={pending} aria-busy={pending}>
        <FormSubmitLabel pending={pending} idleLabel="Invia feedback" />
      </button>
      <small>Il questionario arriva direttamente al nostro ufficio e resta privato.</small>
    </form>
  )
}

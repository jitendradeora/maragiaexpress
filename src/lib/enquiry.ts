import { isTravelDateValue } from "@/lib/travel-dates"

export const leadSources = ["contact", "tailor-made", "tour"] as const

export type LeadSource = (typeof leadSources)[number]

export type LeadFields = {
  source: LeadSource
  page: string
  name: string
  email: string
  phone: string
  country: string
  destination: string
  tour: string
  tourSlug: string
  dates: string
  travelers: string
  interests: string
  accommodation: string
  message: string
}

export type LeadResult = {
  errors: Record<string, string>
  lead: LeadFields | null
  subject: string
  body: string
}

const stays = new Set(["", "Confortevole", "Dimora storica", "Lusso", "Aperto a consigli"])

function clean(value: unknown, length: number) {
  if (typeof value !== "string") return ""
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, length)
}

function line(label: string, value: string) {
  return value ? `${label}: ${value}` : ""
}

export function validateLead(input: Record<string, unknown>): LeadResult {
  const sourceValue = clean(input.source, 20)
  const source = leadSources.find((item) => item === sourceValue)
  const page = clean(input.page, 160)
  const travelers = clean(input.travelers, 3)
  const accommodation = clean(input.accommodation, 40)
  const tourSlug = clean(input.tourSlug, 80)
  const lead: LeadFields = {
    source: source ?? "contact",
    page: /^\/[a-z0-9/-]*$/.test(page) ? page : "",
    name: clean(input.name, 80),
    email: clean(input.email, 120),
    phone: clean(input.phone, 40),
    country: clean(input.country, 80),
    destination: clean(input.destination, 80),
    tour: clean(input.tour, 160),
    tourSlug: /^[a-z0-9-]*$/.test(tourSlug) ? tourSlug : "",
    dates: clean(input.dates, 80),
    travelers,
    interests: clean(input.interests, 160),
    accommodation: stays.has(accommodation) ? accommodation : "",
    message: clean(input.message, 2000),
  }
  const errors: Record<string, string> = {}
  if (!source) errors.source = "Origine della richiesta non valida."
  if (lead.name.length < 2) errors.name = "Inserisci nome e cognome."
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
    errors.email = "Inserisci un indirizzo email valido."
  }
  if (lead.message.length < 10) errors.message = "Scrivi un messaggio di almeno 10 caratteri."
  if (lead.source === "tour" && !lead.dates) errors.dates = "Indica le date preferite."
  if (lead.dates && !isTravelDateValue(lead.dates)) errors.dates = "Seleziona date valide dal calendario."
  const travelersRequired = lead.source === "tour"
  if ((travelersRequired || lead.travelers) && !/^([1-9]|[1-9][0-9])$/.test(lead.travelers)) {
    errors.travelers = "Indica un numero di viaggiatori tra 1 e 99."
  }

  const subject = lead.source === "tour"
    ? `Richiesta tour: ${lead.tour || "tour"}`
    : `Richiesta di viaggio da ${lead.name || "un viaggiatore"}`
  const body = [
    line("Origine", lead.source),
    line("Pagina", lead.page),
    line("Tour", lead.tour),
    line("Nome", lead.name),
    line("Email", lead.email),
    line("Telefono", lead.phone),
    line("Paese", lead.country),
    line("Destinazione", lead.destination),
    line("Date", lead.dates),
    line("Viaggiatori", lead.travelers),
    line("Alloggio", lead.accommodation),
    line("Interessi", lead.interests),
    line("Messaggio", lead.message),
  ].filter(Boolean).join("\n")

  return {
    errors,
    lead: Object.keys(errors).length > 0 ? null : lead,
    subject,
    body,
  }
}

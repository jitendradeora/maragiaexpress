/** Unique archive snippets. Titles stay in WordPress. These replace the shared parent description. */
export const archiveDescriptions: Record<string, string> = {
  "/area/india": "Destinazioni in India: Rajasthan, Ladakh e Himalaya, e India selvaggia.",
  "/area/oltre-india": "Destinazioni oltre l’India: Bhutan, Nepal e Sri Lanka.",
  "/categoria-tour/cultural-tours-of-india":
    "Tour culturali: Rajasthan rurale, Gujarat, Orissa, Bengala e Sikkim, Karnataka e Goa, Introduzione all’India e India del Sud.",
  "/categoria-tour/adventures-in-the-world-india":
    "Tour di viaggio attivo: la festa di Hemis, il Rajasthan in bicicletta e l’Himalaya on the road.",
  "/categoria-tour/indian-festivals-tour":
    "Tour legati alle feste: Hemis, la fiera dei cammelli e la festa dei colori.",
  "/categoria-tour/luxury-and-splendor":
    "Tour di lusso: i tre felini dell’India, il Kerala naturale e il tour del Maragià.",
  "/categoria-tour/tour-of-india":
    "Il tour dell’India, con tappe da Delhi e Udaipur fino a Khajuraho e Varanasi.",
  "/category/cultura": "Articolo: leggere il Rajasthan attraverso le sue città storiche.",
  "/category/pianificazione": "Articolo: pianificare il primo viaggio in India.",
  "/category/viaggiare-bene": "Articolo: perché un viaggio più lento spesso rivela di più.",
  "/gruppo-faq/il-viaggio": "Domande su itinerari personalizzati, viaggi di gruppo e destinazioni attuali.",
  "/gruppo-faq/pagamenti-e-documenti": "Domande su visto e assicurazione, cancellazione e pagamento.",
  "/gruppo-faq/preventivi-e-prezzi": "Domande su preventivi, invio del modulo e prezzi pubblicati.",
}

type ArchiveSeo = {
  path: string
  seoDescription: string
  ogDescription: string
  twitterDescription: string
}

export function describeArchive<T extends ArchiveSeo>(term: T): T {
  const description = archiveDescriptions[term.path]
  if (!description) return term
  return {
    ...term,
    seoDescription: description,
    ogDescription: description,
    twitterDescription: description,
  }
}

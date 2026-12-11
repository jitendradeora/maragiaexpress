export type AnalyticsEventName =
  | "page_view"
  | "button_click"
  | "navigation_click"
  | "destination_click"
  | "tour_click"
  | "experience_click"
  | "article_click"
  | "filter_click"
  | "pagination_click"
  | "generate_lead"
  | "whatsapp_click"
  | "phone_click"
  | "email_click"
  | "form_start"

type AnalyticsParam =
  | "button_name"
  | "button_id"
  | "button_location"
  | "page_path"
  | "page_title"
  | "page_location"
  | "destination_name"
  | "tour_name"
  | "experience_name"
  | "article_name"
  | "filter_name"
  | "form_name"
  | "form_location"
  | "link_url"

type AnalyticsParams = Partial<Record<AnalyticsParam, string>>

const PARAM_KEYS: AnalyticsParam[] = [
  "button_name",
  "button_id",
  "button_location",
  "page_path",
  "page_title",
  "page_location",
  "destination_name",
  "tour_name",
  "experience_name",
  "article_name",
  "filter_name",
  "form_name",
  "form_location",
  "link_url",
]

const LOCATIONS: Array<[string, string]> = [
  [".listing-pager", "Pagination"],
  [".listing-filters", "Destination filters"],
  [".journal-filters", "Journal filters"],
  [".faq-filters", "FAQ filters"],
  [".social-icons", "Social links"],
  [".breadcrumbs", "Breadcrumbs"],
  [".menu-sub", "Dropdown menu"],
  [".site-header", "Header"],
  [".inner-header", "Header"],
  [".footer", "Footer"],
  [".inner-footer", "Footer"],
  [".hero-actions", "Homepage hero"],
  [".hero-foot", "Homepage hero"],
  [".hero", "Homepage hero"],
  [".intro", "Homepage introduction"],
  [".destinations", "Homepage destinations"],
  [".home-tours", "Homepage tours"],
  [".experiences", "Homepage experiences"],
  [".rajasthan", "Homepage feature"],
  [".tailor", "Homepage tailor made"],
  [".journal", "Homepage journal"],
  [".faq.section", "Homepage FAQ"],
  [".newsletter", "Homepage newsletter"],
  [".beyond-destinations", "Destinations"],
  [".destination-listing", "Destinations"],
  [".experience-listing", "Experiences"],
  [".tour-category", "Tours"],
  [".tour-card-grid", "Tours"],
  [".journal-listing", "Journal"],
  [".related-callout", "Call to action"],
  [".related-tours", "Related links"],
  [".tour-price-card", "Tour summary"],
  [".tour-policy-links", "Tour policies"],
  [".tour-enquiry-form", "Tour enquiry"],
  [".tour-gallery", "Tour gallery"],
  [".enquiry-section", "Tailor made enquiry"],
  [".contact-list", "Contact details"],
  [".office-card", "Contact offices"],
  [".contact-page", "Contact"],
  [".faq-page", "FAQ"],
  [".about-page", "About"],
  [".values-band", "About"],
  [".tailor-page", "Tailor made"],
  [".article-page", "Article"],
  [".policy-page", "Policy"],
  [".cms-content", "Page content"],
  [".not-found", "Not found"],
  [".back-to-top", "Back to top"],
]

const DETAIL_ROUTES: Array<{ pattern: RegExp; event: AnalyticsEventName; param: AnalyticsParam }> = [
  { pattern: /^\/destinazioni\/[^/]+\/?$/, event: "destination_click", param: "destination_name" },
  { pattern: /^\/tour\/[^/]+\/?$/, event: "tour_click", param: "tour_name" },
  { pattern: /^\/esperienze\/[^/]+\/?$/, event: "experience_click", param: "experience_name" },
  { pattern: /^\/diario\/[^/]+\/?$/, event: "article_click", param: "article_name" },
]

const FILTER_ROUTE = /^\/(area|categoria-tour|category|gruppo-faq)(\/|$)/

const startedForms = new WeakSet<HTMLFormElement>()
const recordedLeads = new WeakSet<HTMLFormElement>()
let lastTrackedPath: string | null = null
let pageViewGeneration = 0

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[]
  }
}

function appPath(pathname: string) {
  const base = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "")
  if (!base || base === "/") return pathname || "/"
  if (pathname === base) return "/"
  if (pathname.startsWith(`${base}/`)) return pathname.slice(base.length) || "/"
  return pathname || "/"
}

function safeSearch() {
  const params = new URLSearchParams(window.location.search)
  const sensitiveKey = /email|e-mail|phone|tel|name|message|nome|cognome|telefono/i
  for (const key of [...params.keys()]) {
    const value = params.get(key) || ""
    if (sensitiveKey.test(key) || /@/.test(value) || /^\+?[\d\s().-]{7,}$/.test(value)) {
      params.delete(key)
    }
  }
  return params.toString()
}

export function currentPagePath() {
  if (typeof window === "undefined") return "/"
  const path = appPath(window.location.pathname)
  const search = safeSearch()
  return search ? `${path}?${search}` : path
}

function safePageLocation() {
  const url = new URL(window.location.href)
  const search = safeSearch()
  url.search = search ? `?${search}` : ""
  url.hash = ""
  return url.toString()
}

function safeLabel(value: string) {
  const cleaned = value.replace(/\s+/g, " ").trim()
  if (!cleaned) return ""
  if (/@|mailto:/i.test(cleaned)) return ""
  if (/^(tel:|\+)?[\d\s().-]{7,}$/i.test(cleaned)) return ""
  return cleaned.slice(0, 150)
}

function readableText(element: Element) {
  const labelled = element.getAttribute("aria-label")?.trim()
  if (labelled) return safeLabel(labelled)
  const clone = element.cloneNode(true)
  if (!(clone instanceof HTMLElement)) return ""
  clone.querySelectorAll("svg, [aria-hidden='true']").forEach((node) => node.remove())
  return safeLabel(clone.textContent || "")
}

function entityName(element: Element) {
  const heading = element.querySelector("h1, h2, h3, h4, strong")
  const fromHeading = heading ? safeLabel(heading.textContent || "") : ""
  if (fromHeading) return fromHeading
  const span = element.querySelector("span")
  const fromSpan = span ? safeLabel(span.textContent || "") : ""
  if (fromSpan) return fromSpan
  return readableText(element)
}

function locationOf(element: Element) {
  for (const [selector, name] of LOCATIONS) {
    if (element.closest(selector)) return name
  }
  return "Page"
}

function linkTarget(anchor: HTMLAnchorElement) {
  const href = anchor.getAttribute("href") || ""
  if (!href || /^(mailto:|tel:|sms:|javascript:)/i.test(href)) return undefined
  if (isWhatsApp(href) || isWhatsApp(anchor.href)) return undefined
  try {
    const url = new URL(anchor.href, window.location.origin)
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined
    if (/@/.test(`${url.search}${url.hash}`)) return undefined
    if (url.origin === window.location.origin) {
      return `${appPath(url.pathname)}${url.search}${url.hash}`
    }
    return url.toString()
  } catch {
    return undefined
  }
}

function isWhatsApp(href: string) {
  return /wa\.me|whatsapp\.com|api\.whatsapp/i.test(href)
}

function pagePathParam(): AnalyticsParams {
  return { page_path: currentPagePath() }
}

function contactContext(element: HTMLElement, buttonName: string): AnalyticsParams {
  const params = context(element, { button_name: buttonName })
  delete params.link_url
  return params
}

function context(element: HTMLElement, extra: AnalyticsParams = {}): AnalyticsParams {
  const params: AnalyticsParams = {
    ...pagePathParam(),
    button_location: locationOf(element),
    ...extra,
  }
  if (element.id) {
    const buttonId = safeLabel(element.id)
    if (buttonId) params.button_id = buttonId
  }
  if (element instanceof HTMLAnchorElement && !params.link_url) {
    const link = linkTarget(element)
    if (link) params.link_url = link
  }
  return params
}

function formParams(form: HTMLFormElement): AnalyticsParams {
  const params: AnalyticsParams = {
    ...pagePathParam(),
    form_name: safeLabel(form.dataset.analyticsForm || "") || "Form",
    form_location: safeLabel(form.dataset.analyticsLocation || "") || locationOf(form),
  }
  const tourName = safeLabel(form.dataset.analyticsTour || "")
  if (tourName) params.tour_name = tourName
  return params
}

export function pushEvent(event: AnalyticsEventName, params: AnalyticsParams = {}) {
  if (typeof window === "undefined") return
  try {
    window.dataLayer = window.dataLayer || []
    const cleared: Record<string, null> = {}
    for (const key of PARAM_KEYS) cleared[key] = null
    window.dataLayer.push(cleared)
    const payload: Record<string, unknown> = { event }
    for (const key of PARAM_KEYS) {
      const value = params[key]
      if (value) payload[key] = value
    }
    window.dataLayer.push(payload)
  } catch {
    // Analytics must never interrupt navigation or form submission.
  }
}

export function trackPageView() {
  if (typeof window === "undefined") return
  const pagePath = currentPagePath()
  if (lastTrackedPath === null) {
    lastTrackedPath = pagePath
    return
  }
  if (pagePath === lastTrackedPath) return

  const generation = ++pageViewGeneration
  const previousTitle = document.title
  let attempts = 0

  const send = () => {
    if (generation !== pageViewGeneration || currentPagePath() !== pagePath) return
    attempts += 1
    const title = document.title.trim()
    const titleReady = title.length > 0 && title !== previousTitle
    if (!titleReady && attempts < 12) {
      window.setTimeout(send, 100)
      return
    }
    if (generation !== pageViewGeneration || lastTrackedPath === pagePath) return
    lastTrackedPath = pagePath
    pushEvent("page_view", {
      page_path: pagePath,
      page_title: (title || previousTitle).slice(0, 150),
      page_location: safePageLocation(),
    })
  }

  window.setTimeout(send, 80)
}

export function trackFormStart(form: HTMLFormElement | null) {
  if (!form || startedForms.has(form)) return
  startedForms.add(form)
  pushEvent("form_start", formParams(form))
}

export function trackGenerateLead(form: HTMLFormElement | null) {
  if (!form || recordedLeads.has(form)) return
  recordedLeads.add(form)
  pushEvent("generate_lead", formParams(form))
}

function inOpenMobileNav(element: Element) {
  const nav = element.closest(".nav, .inner-nav")
  if (!nav) return false
  return nav.classList.contains("nav-open") || nav.classList.contains("inner-nav-open")
}

function menuLocation(element: Element) {
  if (
    element.closest(".menu-button, .inner-menu, .menu-toggle") ||
    element.closest(".menu-item.is-open") ||
    inOpenMobileNav(element)
  ) {
    return "Mobile menu"
  }
  if (element.closest(".menu-sub")) return "Dropdown menu"
  return "Header"
}

function isLogo(element: Element) {
  return Boolean(element.closest(".brand, .inner-brand, .mobile-nav-brand"))
}

function isHeaderCta(element: Element) {
  return element.classList.contains("nav-cta") || element.classList.contains("inner-nav-cta")
}

function isActionLink(element: HTMLElement) {
  if (element.closest(".related-callout, .hero-actions, .hero-foot, .not-found")) return true
  const className = element.getAttribute("class") || ""
  if (element.classList.contains("button") || className.includes("arrow-link")) return true
  if (element instanceof HTMLAnchorElement) {
    const href = element.getAttribute("href") || ""
    if (href.startsWith("#")) return true
  }
  return false
}

function interactiveTarget(target: EventTarget | null) {
  const element = target instanceof Element ? target : null
  if (!element) return null
  const control = element.closest("a, button")
  if (!(control instanceof HTMLElement)) return null
  if (control.closest("[data-analytics-ignore], .skip-link, .hp-field")) return null
  if (control instanceof HTMLButtonElement && (control.type === "submit" || control.disabled)) return null
  return control
}

function trackControl(element: HTMLElement) {
  if (element instanceof HTMLAnchorElement) {
    const href = element.getAttribute("href") || element.href || ""
    if (/^tel:/i.test(href)) {
      pushEvent("phone_click", contactContext(element, "Phone"))
      return
    }
    if (/^mailto:/i.test(href)) {
      pushEvent("email_click", contactContext(element, "Email"))
      return
    }
    if (isWhatsApp(href)) {
      pushEvent("whatsapp_click", contactContext(element, "WhatsApp"))
      return
    }
  }

  if (element.closest(".listing-pager")) {
    pushEvent(
      "pagination_click",
      context(element, { button_name: readableText(element) || "Page" }),
    )
    return
  }

  if (element.closest(".listing-filters, .journal-filters, .faq-filters")) {
    pushEvent(
      "filter_click",
      context(element, { filter_name: readableText(element) || "Filter" }),
    )
    return
  }

  if (element.closest(".social-icons")) {
    pushEvent(
      "button_click",
      context(element, { button_name: readableText(element) || "Social", button_location: "Social links" }),
    )
    return
  }

  if (element.closest(".menu-button, .inner-menu, .menu-toggle")) {
    pushEvent(
      "navigation_click",
      context(element, {
        button_name: readableText(element) || "Menu",
        button_location: "Mobile menu",
      }),
    )
    return
  }

  if (element.closest(".site-header, .inner-header")) {
    if (isLogo(element)) {
      pushEvent("navigation_click", context(element, { button_name: "Logo", button_location: menuLocation(element) === "Mobile menu" ? "Mobile menu" : "Header" }))
      return
    }
    if (isHeaderCta(element)) {
      pushEvent(
        "button_click",
        context(element, {
          button_name: readableText(element) || "Header CTA",
          button_location: menuLocation(element) === "Mobile menu" ? "Mobile menu" : "Header",
        }),
      )
      return
    }
    pushEvent(
      "navigation_click",
      context(element, {
        button_name: readableText(element) || "Navigation",
        button_location: menuLocation(element),
      }),
    )
    return
  }

  if (element.closest(".footer, .inner-footer")) {
    pushEvent(
      "navigation_click",
      context(element, {
        button_name: isLogo(element) ? "Logo" : readableText(element) || "Footer link",
        button_location: "Footer",
      }),
    )
    return
  }

  if (element.closest(".breadcrumbs")) {
    pushEvent(
      "navigation_click",
      context(element, {
        button_name: readableText(element) || "Breadcrumb",
        button_location: "Breadcrumbs",
      }),
    )
    return
  }

  if (element instanceof HTMLAnchorElement) {
    const path = linkTarget(element)?.split(/[?#]/)[0] || ""
    const detail = DETAIL_ROUTES.find((route) => route.pattern.test(path))
    if (detail) {
      pushEvent(detail.event, context(element, { [detail.param]: entityName(element) || "Item" }))
      return
    }
    if (FILTER_ROUTE.test(path)) {
      pushEvent("filter_click", context(element, { filter_name: readableText(element) || "Filter" }))
      return
    }
  }

  if (isActionLink(element) || element.closest(".back-to-top, .tour-gallery, .faq-list")) {
    pushEvent("button_click", context(element, { button_name: readableText(element) || "Button" }))
    return
  }

  if (element instanceof HTMLAnchorElement) {
    pushEvent("navigation_click", context(element, { button_name: readableText(element) || "Link" }))
    return
  }

  pushEvent("button_click", context(element, { button_name: readableText(element) || "Button" }))
}

function onClick(event: MouseEvent) {
  const control = interactiveTarget(event.target)
  if (!control) return
  trackControl(control)
}

function onFocusIn(event: FocusEvent) {
  const target = event.target
  if (!(target instanceof HTMLElement)) return
  if (target.closest(".hp-field, [data-analytics-ignore]")) return
  const form = target.closest("form")
  if (!(form instanceof HTMLFormElement)) return
  const tag = target.tagName
  if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT" && tag !== "IFRAME") return
  trackFormStart(form)
}

export function installAnalytics() {
  if (typeof document === "undefined") return () => {}
  document.addEventListener("click", onClick, true)
  document.addEventListener("focusin", onFocusIn, true)
  return () => {
    document.removeEventListener("click", onClick, true)
    document.removeEventListener("focusin", onFocusIn, true)
  }
}

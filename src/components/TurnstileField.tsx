"use client"

import { useEffect, useRef } from "react"
import { withBasePath } from "@/lib/base-path"

type TurnstileApi = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

let siteKeyRequest: Promise<string> | null = null

function loadSiteKey() {
  if (!siteKeyRequest) {
    siteKeyRequest = fetch(withBasePath("/api/contact"))
      .then((response) => response.json() as Promise<{ siteKey?: string }>)
      .then((data) => data.siteKey?.trim() || "")
      .catch(() => "")
  }
  return siteKeyRequest
}

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve()
  const existing = document.querySelector<HTMLScriptElement>("script[data-turnstile]")
  if (existing) {
    return new Promise<void>((resolve, reject) => {
      if (window.turnstile) {
        resolve()
        return
      }
      existing.addEventListener("load", () => resolve(), { once: true })
      existing.addEventListener("error", () => reject(new Error("Turnstile did not load")), { once: true })
    })
  }
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script")
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
    script.async = true
    script.dataset.turnstile = "true"
    script.onload = () => resolve()
    script.onerror = () => reject(new Error("Turnstile did not load"))
    document.head.appendChild(script)
  })
}

export function TurnstileField({
  resetKey,
  onToken,
}: {
  resetKey: number
  onToken: (token: string) => void
}) {
  const holder = useRef<HTMLDivElement>(null)
  const onTokenRef = useRef(onToken)
  onTokenRef.current = onToken

  useEffect(() => {
    const element = holder.current
    if (!element) return
    let cancelled = false
    let widgetId = ""

    loadSiteKey()
      .then(async (siteKey) => {
        if (!siteKey || cancelled) return
        await loadTurnstile()
        if (cancelled || !window.turnstile) return
        widgetId = window.turnstile.render(element, {
          sitekey: siteKey,
          theme: "light",
          size: "flexible",
          callback: (token: string) => onTokenRef.current(token),
          "expired-callback": () => onTokenRef.current(""),
          "error-callback": () => onTokenRef.current(""),
        })
      })
      .catch(() => onTokenRef.current(""))

    return () => {
      cancelled = true
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId)
    }
  }, [resetKey])

  return <div className="turnstile-field" ref={holder} />
}

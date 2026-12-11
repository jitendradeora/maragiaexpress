"use client"

import { useEffect, useRef, type RefObject } from "react"

export function FormSubmitLabel({
  pending,
  idleLabel = "Invia la richiesta",
  showArrow = true,
}: {
  pending: boolean
  idleLabel?: string
  showArrow?: boolean
}) {
  if (pending) {
    return (
      <>
        <span className="button-spinner" aria-hidden="true" />
        Sending...
      </>
    )
  }

  return (
    <>
      {idleLabel}
      {showArrow ? <span aria-hidden="true">↗</span> : null}
    </>
  )
}

export async function paintPendingState() {
  await new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => resolve())
    })
  })
}

function headerOffset() {
  const header = document.querySelector<HTMLElement>(".site-header, .inner-header, header")
  if (!header) return 16
  const rect = header.getBoundingClientRect()
  if (rect.bottom <= 0) return 16
  return Math.ceil(rect.bottom) + 12
}

export function scrollSuccessIntoView(node: HTMLElement) {
  const top = Math.max(0, window.scrollY + node.getBoundingClientRect().top - headerOffset())
  const html = document.documentElement
  const previous = html.style.scrollBehavior
  html.style.scrollBehavior = "auto"
  window.scrollTo(0, top)
  html.style.scrollBehavior = previous
}

export function useScrollIntoViewOnMount<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T | null>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const run = () => {
      if (ref.current) scrollSuccessIntoView(ref.current)
    }

    run()
    const frame = window.requestAnimationFrame(() => {
      run()
      window.requestAnimationFrame(run)
    })
    const timers = [40, 120, 280].map((delay) => window.setTimeout(run, delay))

    if (typeof node.focus === "function") {
      node.focus({ preventScroll: true })
    }

    return () => {
      window.cancelAnimationFrame(frame)
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  return ref
}

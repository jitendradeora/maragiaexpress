"use client"

import { useEffect } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { installAnalytics, trackPageView } from "@/lib/analytics"

export default function Analytics() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const search = searchParams.toString()

  useEffect(() => installAnalytics(), [])

  useEffect(() => {
    trackPageView()
  }, [pathname, search])

  return null
}

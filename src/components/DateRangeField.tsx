"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import {
  addMonths,
  formatTravelDates,
  isDateWithinRange,
  parseTravelDates,
  startOfDay,
  toIsoDate,
} from "@/lib/travel-dates"

const weekDays = ["lun", "mar", "mer", "gio", "ven", "sab", "dom"]

type DateRangeFieldProps = {
  name?: string
  required?: boolean
  invalid?: boolean
  minDate?: Date
  maxDate?: Date
  placeholder?: string
}

function monthLabel(date: Date) {
  return new Intl.DateTimeFormat("it-IT", { month: "long", year: "numeric" }).format(date)
}

function buildMonthCells(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const startOffset = (first.getDay() + 6) % 7
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells: Array<Date | null> = []
  for (let i = 0; i < startOffset; i += 1) cells.push(null)
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(month.getFullYear(), month.getMonth(), day))
  }
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export function DateRangeField({
  name = "dates",
  required = false,
  invalid = false,
  minDate,
  maxDate,
  placeholder = "Seleziona le date",
}: DateRangeFieldProps) {
  const dialogId = useId()
  const triggerRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const [value, setValue] = useState("")
  const [open, setOpen] = useState(false)
  const parsed = useMemo(() => parseTravelDates(value), [value])
  const [visibleMonth, setVisibleMonth] = useState(() => startOfDay(new Date()))
  const [draftStart, setDraftStart] = useState<Date | null>(null)
  const [draftEnd, setDraftEnd] = useState<Date | null>(null)

  useEffect(() => {
    if (!open) return
    const selected = parseTravelDates(value)
    const today = startOfDay(new Date())
    const initial =
      selected?.start ??
      (minDate && today < startOfDay(minDate)
        ? minDate
        : maxDate && today > startOfDay(maxDate)
          ? maxDate
          : today)
    setVisibleMonth(new Date(initial.getFullYear(), initial.getMonth(), 1))
    setDraftStart(selected?.start ?? null)
    setDraftEnd(selected?.end ?? null)
  }, [open, value, minDate, maxDate])

  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    function onPointer(event: MouseEvent) {
      const target = event.target as Node
      if (dialogRef.current?.contains(target) || triggerRef.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("mousedown", onPointer)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("mousedown", onPointer)
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  function chooseDay(day: Date) {
    if (!isDateWithinRange(day, minDate, maxDate)) return
    if (!draftStart || (draftStart && draftEnd)) {
      setDraftStart(day)
      setDraftEnd(null)
      return
    }
    if (day < draftStart) {
      setDraftEnd(draftStart)
      setDraftStart(day)
      return
    }
    setDraftEnd(day)
  }

  function confirmSelection() {
    if (!draftStart) return
    setValue(formatTravelDates(draftStart, draftEnd ?? draftStart))
    setOpen(false)
    triggerRef.current?.focus()
  }

  function clearSelection() {
    setValue("")
    setDraftStart(null)
    setDraftEnd(null)
    setOpen(false)
    triggerRef.current?.focus()
  }

  const cells = buildMonthCells(visibleMonth)
  const preview = draftStart ? formatTravelDates(draftStart, draftEnd ?? draftStart) : "Seleziona la data di inizio"

  const calendar = open
    ? createPortal(
        <div className="date-picker-overlay">
          <div
            className="date-picker"
            role="dialog"
            aria-modal="true"
            aria-labelledby={dialogId}
            ref={dialogRef}
          >
            <div className="date-picker-head">
              <button
                type="button"
                className="date-picker-nav"
                onClick={() => setVisibleMonth((month) => addMonths(month, -1))}
                aria-label="Mese precedente"
              >
                ‹
              </button>
              <p id={dialogId}>{monthLabel(visibleMonth)}</p>
              <button
                type="button"
                className="date-picker-nav"
                onClick={() => setVisibleMonth((month) => addMonths(month, 1))}
                aria-label="Mese successivo"
              >
                ›
              </button>
            </div>
            <div className="date-picker-week" aria-hidden="true">
              {weekDays.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
            <div className="date-picker-grid">
              {cells.map((day, index) => {
                if (!day) return <span key={`empty-${index}`} />
                const iso = toIsoDate(day)
                const disabled = !isDateWithinRange(day, minDate, maxDate)
                const isStart = draftStart ? toIsoDate(draftStart) === iso : false
                const isEnd = draftEnd ? toIsoDate(draftEnd) === iso : false
                const inRange =
                  draftStart && draftEnd
                    ? day >= startOfDay(draftStart) && day <= startOfDay(draftEnd)
                    : false
                return (
                  <button
                    key={iso}
                    type="button"
                    className={[
                      "date-picker-day",
                      isStart || isEnd ? "is-selected" : "",
                      inRange ? "is-in-range" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    disabled={disabled}
                    onClick={() => chooseDay(day)}
                    aria-pressed={isStart || isEnd}
                    aria-label={formatTravelDates(day)}
                  >
                    {day.getDate()}
                  </button>
                )
              })}
            </div>
            <p className="date-picker-preview">{preview}</p>
            <div className="date-picker-actions">
              {!required && (
                <button type="button" className="date-picker-clear" onClick={clearSelection}>
                  Cancella
                </button>
              )}
              <button
                type="button"
                className="date-picker-confirm"
                onClick={confirmSelection}
                disabled={!draftStart}
              >
                Conferma
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )
    : null

  return (
    <span className="date-range-field">
      <input
        ref={triggerRef}
        type="text"
        value={value}
        placeholder={placeholder}
        required={required}
        aria-invalid={invalid ? true : undefined}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-readonly="true"
        autoComplete="off"
        inputMode="none"
        onChange={() => undefined}
        onBeforeInput={(event) => event.preventDefault()}
        onPaste={(event) => event.preventDefault()}
        onDrop={(event) => event.preventDefault()}
        onClick={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Tab" || event.key === "Escape") return
          if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
            event.preventDefault()
            setOpen(true)
            return
          }
          if (event.key.length === 1 || event.key === "Backspace" || event.key === "Delete") {
            event.preventDefault()
          }
        }}
      />
      <input type="hidden" name={name} value={value} />
      {parsed ? null : value ? <span className="field-error">Seleziona date valide dal calendario.</span> : null}
      {calendar}
    </span>
  )
}

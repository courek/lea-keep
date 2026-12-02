import { ref } from 'vue'
import { defineStore } from 'pinia'
import { isISODate, todayISO } from '@/domain/dates'
import { roundTo } from '@/domain/format'
import { LIMITS } from '@/domain/limits'
import type { WeightEntry } from '@/domain/types'
import { useProfileStore } from './profile'

type Commit = () => void

export const useWeightStore = defineStore('weights', () => {
  const entries = ref<WeightEntry[]>([])
  let onCommit: Commit | null = null

  function setOnCommit(listener: Commit) {
    onCommit = listener
  }

  function hydrate(next: WeightEntry[]) {
    entries.value = [...next].sort(byDate)
  }

  function save(input: Omit<WeightEntry, 'id'>): 'created' | 'updated' | 'invalid' {
    if (!isISODate(input.date) || input.date > todayISO()) return 'invalid'
    const weightKg = roundTo(input.weightKg, 1)
    if (!inRange(weightKg, LIMITS.weightKg)) return 'invalid'
    const bodyFatPercent = optionalDecimal(input.bodyFatPercent, LIMITS.bodyFat)
    const waistCm = optionalDecimal(input.waistCm, LIMITS.waistCm)
    if (bodyFatPercent === 'invalid' || waistCm === 'invalid') return 'invalid'

    const existing = entries.value.find((entry) => entry.date === input.date)
    const nextEntry: WeightEntry = {
      id: existing?.id ?? crypto.randomUUID(),
      date: input.date,
      weightKg,
    }
    if (typeof bodyFatPercent === 'number') nextEntry.bodyFatPercent = bodyFatPercent
    if (typeof waistCm === 'number') nextEntry.waistCm = waistCm

    const next = entries.value.filter((entry) => entry.date !== input.date)
    next.push(nextEntry)
    next.sort(byDate)
    entries.value = next

    const latest = next[next.length - 1]
    if (latest?.date === nextEntry.date) {
      useProfileStore().patch({ weightKg }, { touchCustomized: false, silent: true })
    }
    onCommit?.()
    return existing ? 'updated' : 'created'
  }

  function remove(id: string) {
    const latestBefore = entries.value[entries.value.length - 1]
    entries.value = entries.value.filter((entry) => entry.id !== id)
    const latestAfter = entries.value[entries.value.length - 1]
    if (latestBefore?.id === id && latestAfter) {
      useProfileStore().patch({ weightKg: latestAfter.weightKg }, { touchCustomized: false, silent: true })
    }
    onCommit?.()
  }

  return { entries, setOnCommit, hydrate, save, remove }
})

function byDate(a: WeightEntry, b: WeightEntry) {
  return a.date.localeCompare(b.date)
}

function inRange(value: number, limit: { min: number; max: number }) {
  return Number.isFinite(value) && value >= limit.min && value <= limit.max
}

function optionalDecimal(
  value: number | undefined,
  limit: { min: number; max: number },
): number | undefined | 'invalid' {
  if (value === undefined) return undefined
  const rounded = roundTo(value, 1)
  if (!inRange(rounded, limit)) return 'invalid'
  return rounded
}

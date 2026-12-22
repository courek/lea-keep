import { ref } from 'vue'
import { defineStore } from 'pinia'

type Commit = () => void

export const useDayStore = defineStore('days', () => {
  const freeDays = ref<string[]>([])
  const customDays = ref<string[]>([])
  let onCommit: Commit | null = null

  function setOnCommit(listener: Commit) {
    onCommit = listener
  }

  function hydrate(next: { freeDays: string[]; customDays: string[] }) {
    freeDays.value = [...next.freeDays]
    customDays.value = [...next.customDays]
  }

  function isFree(date: string) {
    return freeDays.value.includes(date)
  }

  function setFree(date: string, free: boolean) {
    const has = freeDays.value.includes(date)
    if (free === has) return
    freeDays.value = free
      ? [...freeDays.value, date].sort()
      : freeDays.value.filter((item) => item !== date)
    onCommit?.()
  }

  function isCustom(date: string) {
    return customDays.value.includes(date)
  }

  function markCustom(date: string) {
    if (customDays.value.includes(date)) return
    customDays.value = [...customDays.value, date].sort()
    onCommit?.()
  }

  function unmarkCustom(date: string) {
    if (!customDays.value.includes(date)) return
    customDays.value = customDays.value.filter((item) => item !== date)
    onCommit?.()
  }

  return { freeDays, customDays, setOnCommit, hydrate, isFree, setFree, isCustom, markCustom, unmarkCustom }
})

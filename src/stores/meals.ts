import { ref } from 'vue'
import { defineStore } from 'pinia'
import { normalizeMealLine, type MealInput } from '@/domain/mealLine'
import type { MealEntry } from '@/domain/types'

type Commit = () => void

export const useMealStore = defineStore('meals', () => {
  const entries = ref<MealEntry[]>([])
  let onCommit: Commit | null = null

  function setOnCommit(listener: Commit) {
    onCommit = listener
  }

  function hydrate(next: MealEntry[]) {
    entries.value = next
  }

  function add(input: MealInput) {
    return addMany([input])
  }

  function addMany(inputs: MealInput[]) {
    if (inputs.length === 0) return false
    const normalized: MealInput[] = []
    for (const input of inputs) {
      const item = normalize(input)
      if (!item) return false
      normalized.push(item)
    }
    entries.value = [
      ...entries.value,
      ...normalized.map((item) => ({ ...item, id: crypto.randomUUID() })),
    ]
    onCommit?.()
    return true
  }

  function replaceMainMeals(date: string, slots: MealEntry['meal'][], inputs: MealInput[]) {
    if (inputs.length === 0) return false
    const normalized: MealInput[] = []
    for (const input of inputs) {
      const item = normalize(input)
      if (!item) return false
      normalized.push(item)
    }
    const slotSet = new Set(slots)
    const kept = entries.value.filter((entry) => entry.date !== date || !slotSet.has(entry.meal))
    entries.value = [
      ...kept,
      ...normalized.map((item) => ({ ...item, id: crypto.randomUUID() })),
    ]
    onCommit?.()
    return true
  }

  function update(id: string, input: MealInput) {
    const normalized = normalize(input)
    const index = entries.value.findIndex((entry) => entry.id === id)
    if (!normalized || index < 0) return false
    const next = entries.value.slice()
    next[index] = { ...normalized, id }
    entries.value = next
    onCommit?.()
    return true
  }

  function remove(id: string) {
    entries.value = entries.value.filter((entry) => entry.id !== id)
    onCommit?.()
  }

  function removeOnDate(date: string) {
    entries.value = entries.value.filter((entry) => entry.date !== date)
    onCommit?.()
  }

  return { entries, setOnCommit, hydrate, add, addMany, replaceMainMeals, update, remove, removeOnDate }
})

function normalize(input: MealInput): MealInput | null {
  return normalizeMealLine(input, false)
}

import { emptySnapshot, readSnapshot, writeSnapshot } from '@/storage/snapshot'
import { useAuthStore } from './auth'
import type { Snapshot } from '@/domain/types'
import { useDayStore } from './days'
import { useMealStore } from './meals'
import { usePlanStore } from './plans'
import { useProfileStore } from './profile'
import { useToastStore } from './toast'
import { useWeightStore } from './weights'

let hydrating = false
let timer = 0
let writing: Promise<void> | null = null

function plain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export function collectSnapshot(): Snapshot {
  return {
    version: 1,
    profile: plain(useProfileStore().profile),
    weights: plain(useWeightStore().entries),
    meals: plain(useMealStore().entries),
    freeDays: plain(useDayStore().freeDays),
    plans: plain(usePlanStore().entries),
    customDays: plain(useDayStore().customDays),
  }
}

async function flushPersist() {
  const result = await writeSnapshot(collectSnapshot())
  if (!result.ok) useToastStore().show(result.message)
}

export function persistNow() {
  if (hydrating) return
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    writing = flushPersist().finally(() => {
      writing = null
    })
  }, 350)
}

export async function persistImmediately() {
  if (hydrating) return
  window.clearTimeout(timer)
  if (writing) await writing
  await flushPersist()
}

function bindStores() {
  useProfileStore().setOnCommit(persistNow)
  useWeightStore().setOnCommit(persistNow)
  useMealStore().setOnCommit(persistNow)
  usePlanStore().setOnCommit(persistNow)
  useDayStore().setOnCommit(persistNow)
}

export async function installPersistence() {
  bindStores()
  hydrating = true
  const loaded = await readSnapshot()
  useProfileStore().hydrate(loaded.snapshot.profile)
  useWeightStore().hydrate(loaded.snapshot.weights)
  useMealStore().hydrate(loaded.snapshot.meals)
  usePlanStore().hydrate(loaded.snapshot.plans)
  useDayStore().hydrate({ freeDays: loaded.snapshot.freeDays, customDays: loaded.snapshot.customDays })
  hydrating = false

  if (loaded.warning) useToastStore().show(loaded.warning)
}

export function replaceAll(snapshot: Snapshot) {
  hydrating = true
  useProfileStore().hydrate(snapshot.profile)
  useWeightStore().hydrate(snapshot.weights)
  useMealStore().hydrate(snapshot.meals)
  usePlanStore().hydrate(snapshot.plans)
  useDayStore().hydrate({ freeDays: snapshot.freeDays, customDays: snapshot.customDays })
  hydrating = false
  persistNow()
}

export function resetAll() {
  replaceAll(emptySnapshot())
}

export async function signOut() {
  await persistImmediately()
  await useAuthStore().logout()
  clearMemory()
}

export function clearMemory() {
  hydrating = true
  const snapshot = emptySnapshot()
  useProfileStore().hydrate(snapshot.profile)
  useWeightStore().hydrate(snapshot.weights)
  useMealStore().hydrate(snapshot.meals)
  usePlanStore().hydrate(snapshot.plans)
  useDayStore().hydrate({ freeDays: snapshot.freeDays, customDays: snapshot.customDays })
  hydrating = false
}

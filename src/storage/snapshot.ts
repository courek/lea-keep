import { createDefaultProfile } from '@/domain/defaults'
import { parseSnapshot } from '@/domain/validate'
import type { Snapshot } from '@/domain/types'

/** 整个应用只存这一份快照，导出时不会漏掉某一类记录。 */
export const STORAGE_KEY = 'lea-keep.v1'

export function emptySnapshot(): Snapshot {
  return {
    version: 1,
    profile: createDefaultProfile(),
    weights: [],
    meals: [],
    freeDays: [],
    plans: [],
    customDays: [],
  }
}

export function readSnapshot(): { snapshot: Snapshot; warning?: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { snapshot: emptySnapshot() }
    const parsed = parseSnapshot(JSON.parse(raw) as unknown)
    if (!parsed.ok) {
      return {
        snapshot: emptySnapshot(),
        warning: '本地存档读不出来，先显示示例计划。在你修改之前，不会覆盖原来的数据。',
      }
    }
    return { snapshot: parsed.snapshot }
  } catch {
    return { snapshot: emptySnapshot(), warning: '浏览器没有允许读取本地数据，已使用示例计划。' }
  }
}

export function writeSnapshot(snapshot: Snapshot): { ok: true } | { ok: false; message: string } {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
    return { ok: true }
  } catch {
    return { ok: false, message: '浏览器无法保存数据，可能是存储空间已满或处于隐私模式。' }
  }
}

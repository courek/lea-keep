import { createDefaultProfile } from '@/domain/defaults'
import { parseSnapshot } from '@/domain/validate'
import type { Snapshot } from '@/domain/types'
import { api } from '@/api/client'

/** 旧版本把整份快照存在浏览器里。登录后可选择导入到当前账号。 */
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

export function readLocalSnapshot(): Snapshot | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = parseSnapshot(JSON.parse(raw) as unknown)
    return parsed.ok ? parsed.snapshot : null
  } catch {
    return null
  }
}

export function localSnapshotHasData(snapshot: Snapshot): boolean {
  return (
    snapshot.profile.customized ||
    snapshot.weights.length > 0 ||
    snapshot.meals.length > 0 ||
    snapshot.plans.length > 0 ||
    snapshot.freeDays.length > 0
  )
}

export function clearLocalSnapshot() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // 浏览器禁用存储时忽略即可。
  }
}

export async function readSnapshot(): Promise<{ snapshot: Snapshot; warning?: string }> {
  try {
    const payload = await api<unknown>('/api/snapshot')
    const parsed = parseSnapshot(payload)
    if (!parsed.ok) {
      return {
        snapshot: emptySnapshot(),
        warning: '账号里的存档读不出来，先显示示例计划。在你修改之前，不会覆盖原来的数据。',
      }
    }
    return { snapshot: parsed.snapshot }
  } catch {
    return { snapshot: emptySnapshot(), warning: '暂时读不到账号数据，已使用示例计划。' }
  }
}

export async function writeSnapshot(snapshot: Snapshot): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    await api('/api/snapshot', { method: 'PUT', body: JSON.stringify(snapshot) })
    return { ok: true }
  } catch (error) {
    const message = error instanceof Error ? error.message : '保存失败，请稍后重试。'
    return { ok: false, message }
  }
}

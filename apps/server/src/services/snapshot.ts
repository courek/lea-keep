import { createDefaultProfile, parseSnapshot, type Snapshot } from '@lea-keep/shared'
import { readSnapshotJson, writeSnapshotJson } from '../storage/snapshots'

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

export function loadUserSnapshot(userId: string): Snapshot {
  const raw = readSnapshotJson(userId)
  if (!raw) {
    const snapshot = emptySnapshot()
    saveUserSnapshot(userId, snapshot)
    return snapshot
  }
  try {
    const parsed = parseSnapshot(JSON.parse(raw) as unknown)
    if (parsed.ok) return parsed.snapshot
  } catch {
    // 坏档时退回空快照，避免把损坏内容继续传给前端。
  }
  const snapshot = emptySnapshot()
  saveUserSnapshot(userId, snapshot)
  return snapshot
}

export function saveUserSnapshot(userId: string, snapshot: Snapshot) {
  writeSnapshotJson(userId, JSON.stringify(snapshot), new Date().toISOString())
}

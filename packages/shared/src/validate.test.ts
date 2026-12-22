import { describe, expect, it } from 'vitest'
import { createDefaultProfile } from './defaults'
import { weightGapText } from './format'
import { parseSnapshot } from './validate'

describe('parseSnapshot', () => {
  const snapshot = {
    version: 1,
    profile: createDefaultProfile(),
    weights: [
      { id: 'w1', date: '2026-11-29', weightKg: 75 },
      { id: 'w2', date: '2026-11-30', weightKg: 70 },
      { id: 'w3', date: '2026-11-30', weightKg: 74.2, bodyFatPercent: 18, waistCm: 80 },
    ],
    meals: [{ id: 'm1', date: '2026-11-30', meal: 'lunch', name: '米饭', kcal: 232, protein: 4.2, carb: 51, fat: 0.4 }],
  }

  it('accepts a backup and keeps the latest weight for a duplicated day', () => {
    const parsed = parseSnapshot(snapshot)
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.snapshot.weights.map((entry) => entry.weightKg)).toEqual([75, 74.2])
    expect(parsed.snapshot.meals).toHaveLength(1)
  })

  it('reads older backups that have no meal-plan fields', () => {
    const profile = { ...createDefaultProfile() }
    delete (profile as { mainMealCount?: number }).mainMealCount
    delete (profile as { bodyFatPercent?: number }).bodyFatPercent
    const parsed = parseSnapshot({ ...snapshot, profile })
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.snapshot.profile.mainMealCount).toBe(3)
    expect(parsed.snapshot.profile.bodyFatPercent).toBe(18)
    expect(parsed.snapshot.freeDays).toEqual([])
  })

  it('keeps a five-meal plan and free days', () => {
    const parsed = parseSnapshot({
      ...snapshot,
      profile: { ...createDefaultProfile(), mainMealCount: 5 },
      freeDays: ['2026-12-01', '2026-12-01'],
    })
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.snapshot.profile.mainMealCount).toBe(5)
    expect(parsed.snapshot.freeDays).toEqual(['2026-12-01'])
  })

  it('rejects files that are not a version 1 backup', () => {
    expect(parseSnapshot([])).toMatchObject({ ok: false })
    expect(parseSnapshot({ version: 2 })).toMatchObject({ ok: false })
    expect(parseSnapshot({ version: 1, profile: { ...createDefaultProfile(), age: 8 } })).toMatchObject({ ok: false })
  })
})

describe('weightGapText', () => {
  it('describes the gap to the target weight', () => {
    expect(weightGapText(70, 70)).toBe('已达到目标体重')
    expect(weightGapText(73.24, 70)).toBe('比目标重 3.2 kg')
    expect(weightGapText(68, 70)).toBe('比目标轻 2.0 kg')
  })
})

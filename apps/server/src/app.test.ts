import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createDefaultProfile } from '@lea-keep/shared'
import { createApp } from './app'
import { closeDb, openDb } from './storage/db'

function cookieFrom(response: Response): string {
  const raw = response.headers.get('set-cookie') ?? ''
  return raw.split(';')[0] ?? ''
}

async function register(app: ReturnType<typeof createApp>, username: string, password = 'secret1') {
  return app.request('/api/auth/register', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
}

describe('server auth and snapshot', () => {
  beforeEach(() => {
    closeDb()
    openDb(':memory:')
  })

  afterEach(() => {
    closeDb()
  })

  it('registers, reads empty snapshot, and isolates users', async () => {
    const app = createApp()
    const first = await register(app, '阿明')
    expect(first.status).toBe(200)
    const cookieA = cookieFrom(first)

    const snapshotA = await app.request('/api/snapshot', { headers: { cookie: cookieA } })
    expect(snapshotA.status).toBe(200)
    const bodyA = (await snapshotA.json()) as { meals: unknown[] }
    expect(bodyA.meals).toEqual([])

    const saved = await app.request('/api/snapshot', {
      method: 'PUT',
      headers: { 'content-type': 'application/json', cookie: cookieA },
      body: JSON.stringify({
        version: 1,
        profile: { ...createDefaultProfile(), customized: true },
        weights: [{ id: 'w1', date: '2026-12-22', weightKg: 70 }],
        meals: [],
        freeDays: [],
        plans: [],
        customDays: [],
      }),
    })
    expect(saved.status).toBe(200)

    const second = await register(app, '小林')
    const cookieB = cookieFrom(second)
    const snapshotB = await app.request('/api/snapshot', { headers: { cookie: cookieB } })
    const bodyB = (await snapshotB.json()) as { weights: unknown[]; profile: { customized: boolean } }
    expect(bodyB.weights).toEqual([])
    expect(bodyB.profile.customized).toBe(false)

    const againA = await app.request('/api/snapshot', { headers: { cookie: cookieA } })
    const againBody = (await againA.json()) as { weights: Array<{ weightKg: number }> }
    expect(againBody.weights[0]?.weightKg).toBe(70)
  })

  it('rejects anonymous snapshot access and bad passwords', async () => {
    const app = createApp()
    const denied = await app.request('/api/snapshot')
    expect(denied.status).toBe(401)

    await register(app, 'lea')
    const bad = await app.request('/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username: 'lea', password: 'wrong-password' }),
    })
    expect(bad.status).toBe(401)
  })
})

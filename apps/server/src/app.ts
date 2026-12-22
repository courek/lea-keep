import { Hono } from 'hono'
import { parseSnapshot } from '@lea-keep/shared'
import { hashPassword, verifyPassword } from './auth/password'
import { readPassword, readUsername } from './auth/credentials'
import { attachSessionCookie, clearSessionCookie, createSession, readSessionUser } from './auth/session'
import { loadUserSnapshot, saveUserSnapshot, emptySnapshot } from './services/snapshot'
import { findUserByUsername, insertUser } from './storage/users'

type AppEnv = {
  Variables: {
    userId: string
    username: string
  }
}

export function createApp() {
  const app = new Hono<AppEnv>()

  app.get('/api/health', (c) => c.json({ ok: true }))

  app.post('/api/auth/register', async (c) => {
    const body = await readJson(c.req.raw)
    const username = readUsername(body?.username)
    const password = readPassword(body?.password)
    if (!username) return c.json({ message: '用户名需为 2 到 32 位，可用中文、字母、数字和下划线。' }, 400)
    if (!password) return c.json({ message: '密码长度需为 6 到 72 位。' }, 400)
    if (findUserByUsername(username)) return c.json({ message: '这个用户名已经有人用了。' }, 409)

    const user = {
      id: crypto.randomUUID(),
      username,
      password_hash: await hashPassword(password),
      created_at: new Date().toISOString(),
    }
    insertUser(user)
    saveUserSnapshot(user.id, emptySnapshot())
    attachSessionCookie(c, createSession(user.id))
    return c.json({ user: { id: user.id, username: user.username } })
  })

  app.post('/api/auth/login', async (c) => {
    const body = await readJson(c.req.raw)
    const username = typeof body?.username === 'string' ? body.username.trim() : ''
    const password = typeof body?.password === 'string' ? body.password : ''
    const user = username ? findUserByUsername(username) : undefined
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return c.json({ message: '用户名或密码不对。' }, 401)
    }
    attachSessionCookie(c, createSession(user.id))
    return c.json({ user: { id: user.id, username: user.username } })
  })

  app.post('/api/auth/logout', (c) => {
    clearSessionCookie(c)
    return c.json({ ok: true })
  })

  app.get('/api/auth/me', (c) => {
    const user = readSessionUser(c)
    if (!user) return c.json({ message: '请先登录。' }, 401)
    return c.json({ user: { id: user.id, username: user.username } })
  })

  app.use('/api/snapshot', async (c, next) => {
    const user = readSessionUser(c)
    if (!user) return c.json({ message: '请先登录。' }, 401)
    c.set('userId', user.id)
    c.set('username', user.username)
    await next()
  })

  app.get('/api/snapshot', (c) => {
    return c.json(loadUserSnapshot(c.get('userId')))
  })

  app.put('/api/snapshot', async (c) => {
    const body = await readJson(c.req.raw)
    const parsed = parseSnapshot(body)
    if (!parsed.ok) return c.json({ message: parsed.message }, 400)
    saveUserSnapshot(c.get('userId'), parsed.snapshot)
    return c.json({ ok: true })
  })

  return app
}

async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const value = (await request.json()) as unknown
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      return value as Record<string, unknown>
    }
    return null
  } catch {
    return null
  }
}

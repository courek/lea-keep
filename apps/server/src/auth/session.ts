import { createHash, randomBytes } from 'node:crypto'
import type { Context } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { deleteExpiredSessions, deleteSession, findSession, insertSession } from '../storage/sessions'
import { findUserById, type UserRow } from '../storage/users'

export const SESSION_COOKIE = 'lea_session'
const SESSION_DAYS = 30

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

function expiryIso() {
  return new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString()
}

export function createSession(userId: string): string {
  deleteExpiredSessions(new Date().toISOString())
  const token = randomBytes(32).toString('hex')
  insertSession({
    id: hashToken(token),
    user_id: userId,
    expires_at: expiryIso(),
  })
  return token
}

export function attachSessionCookie(c: Context, token: string) {
  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'Lax',
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
    secure: process.env.NODE_ENV === 'production',
  })
}

export function clearSessionCookie(c: Context) {
  const token = getCookie(c, SESSION_COOKIE)
  if (token) deleteSession(hashToken(token))
  deleteCookie(c, SESSION_COOKIE, { path: '/' })
}

export function readSessionUser(c: Context): UserRow | null {
  const token = getCookie(c, SESSION_COOKIE)
  if (!token) return null
  const session = findSession(hashToken(token))
  if (!session) return null
  if (session.expires_at <= new Date().toISOString()) {
    deleteSession(session.id)
    return null
  }
  return findUserById(session.user_id) ?? null
}

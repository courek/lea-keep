import { getDb } from './db'

export interface SessionRow {
  id: string
  user_id: string
  expires_at: string
}

export function insertSession(session: SessionRow) {
  getDb()
    .prepare('INSERT INTO sessions (id, user_id, expires_at) VALUES (@id, @user_id, @expires_at)')
    .run({ ...session })
}

export function findSession(id: string): SessionRow | undefined {
  return getDb().prepare('SELECT id, user_id, expires_at FROM sessions WHERE id = ?').get(id) as SessionRow | undefined
}

export function deleteSession(id: string) {
  getDb().prepare('DELETE FROM sessions WHERE id = ?').run(id)
}

export function deleteExpiredSessions(nowIso: string) {
  getDb().prepare('DELETE FROM sessions WHERE expires_at <= ?').run(nowIso)
}

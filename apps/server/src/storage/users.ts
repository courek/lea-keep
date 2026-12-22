import { getDb } from './db'

export interface UserRow {
  id: string
  username: string
  password_hash: string
  created_at: string
}

export function findUserByUsername(username: string): UserRow | undefined {
  return getDb().prepare('SELECT id, username, password_hash, created_at FROM users WHERE username = ?').get(username) as
    | UserRow
    | undefined
}

export function findUserById(id: string): UserRow | undefined {
  return getDb().prepare('SELECT id, username, password_hash, created_at FROM users WHERE id = ?').get(id) as
    | UserRow
    | undefined
}

export function insertUser(user: UserRow) {
  getDb()
    .prepare('INSERT INTO users (id, username, password_hash, created_at) VALUES (@id, @username, @password_hash, @created_at)')
    .run({ ...user })
}

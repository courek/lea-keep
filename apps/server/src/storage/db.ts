import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'

const defaultFile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../data/lea-keep.db')

let db: DatabaseSync | null = null

/** 只有这一层直接打开 SQLite。以后换 MySQL 时，优先改 storage 目录。 */
export function getDb(): DatabaseSync {
  if (!db) throw new Error('数据库还没有打开')
  return db
}

export function openDb(file = process.env.LEA_KEEP_DB ?? defaultFile): DatabaseSync {
  if (db) return db
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true })
  db = new DatabaseSync(file)
  db.exec('PRAGMA journal_mode = WAL')
  db.exec('PRAGMA foreign_keys = ON')
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS snapshots (
      user_id TEXT PRIMARY KEY,
      payload_json TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `)
  return db
}

export function closeDb() {
  db?.close()
  db = null
}

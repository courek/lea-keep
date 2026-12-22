import { getDb } from './db'

export function readSnapshotJson(userId: string): string | undefined {
  const row = getDb().prepare('SELECT payload_json FROM snapshots WHERE user_id = ?').get(userId) as
    | { payload_json: string }
    | undefined
  return row?.payload_json
}

export function writeSnapshotJson(userId: string, payloadJson: string, updatedAt: string) {
  getDb()
    .prepare(
      `INSERT INTO snapshots (user_id, payload_json, updated_at)
       VALUES (@user_id, @payload_json, @updated_at)
       ON CONFLICT(user_id) DO UPDATE SET
         payload_json = excluded.payload_json,
         updated_at = excluded.updated_at`,
    )
    .run({ user_id: userId, payload_json: payloadJson, updated_at: updatedAt })
}

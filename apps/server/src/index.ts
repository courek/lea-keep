import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { createApp } from './app'
import { openDb } from './storage/db'

const port = Number(process.env.PORT ?? 3000)
const webDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../web/dist')

openDb()
const app = createApp()

if (fs.existsSync(webDist)) {
  app.use('/*', serveStatic({ root: path.relative(process.cwd(), webDist) || '.' }))
  app.get('*', serveStatic({ path: path.join(path.relative(process.cwd(), webDist) || '.', 'index.html') }))
}

serve({ fetch: app.fetch, port }, () => {
  console.log(`LEA 后端已启动：http://localhost:${port}`)
})

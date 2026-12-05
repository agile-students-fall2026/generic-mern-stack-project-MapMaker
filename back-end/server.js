import { createApp } from './app.js'
import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'

dotenv.config({ path: fileURLToPath(new URL('.env', import.meta.url)), quiet: true })

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('Set JWT_SECRET to a long random value in back-end/.env.')
  process.exit(1)
}

const port = process.env.PORT || 3001
createApp(process.env.JWT_SECRET).listen(port, () => console.log(`MapMaker API running at http://localhost:${port}`))

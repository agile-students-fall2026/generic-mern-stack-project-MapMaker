
import { createApp } from './app.js'
import { connectToDatabase } from './db.js'
import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'
import Anthropic from '@anthropic-ai/sdk'

dotenv.config({
  path: fileURLToPath(new URL('.env', import.meta.url)),
  quiet: true
})

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('Set JWT_SECRET to a long random value in back-end/.env.')
  process.exit(1)
}

const port = process.env.PORT || 3001

let anthropic = null

if (process.env.ANTHROPIC_API_KEY) {
  anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
} else {
  console.log('ANTHROPIC_API_KEY not set. AI country answers are turned off.')
}

try {
  const connected = await connectToDatabase(process.env.MONGODB_URI)

  if (connected) {
    console.log('MongoDB connected.')
  } else {
    console.log('MongoDB not configured. Using existing in-memory storage.')
  }

  createApp(process.env.JWT_SECRET, anthropic).listen(port, () => {
    console.log(`MapMaker API running at http://localhost:${port}`)
  })
} catch (error) {
  console.error('MongoDB connection failed:', error.message)
  process.exitCode = 1
}

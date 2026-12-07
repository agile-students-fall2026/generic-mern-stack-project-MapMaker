import mongoose from 'mongoose'
import Answer from './models/Answer.js'

// Saves answers in MongoDB when the database is connected, otherwise skips.
export async function saveAnswer(answer, model = Answer, connected = mongoose.connection.readyState === 1) {
  if (!connected) {
    return false
  }

  try {
    await model.create(answer)
    return true
  } catch (error) {
    console.error('Could not save the answer:', error.message)
    return false
  }
}

// Sprint 3: this route asks our LLM to respond with the list of countries that answer the user's question.
export default function addCountryRoutes(app, anthropic) {
  app.post('/api/countries', async (req, res) => {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : ''
    if (!question || question.length > 140) return res.status(400).json({ error: 'Enter a question of up to 140 characters.' })

    if (!anthropic) {
      return res.status(503).json({ error: 'AI answers are turned off: ANTHROPIC_API_KEY is not set on the server.' })
    }

    const answer = {
      title: question.slice(0, 80),
      description: 'AI is not connected yet.',
      selectedCountries: [],
      sources: [],
    }
    await saveAnswer({ ...answer, question, ownerId: req.user.id })
    res.json(answer)
  })
}

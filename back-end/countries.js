// Sprint 3: this route asks our LLM to respond with the list of countries that answer the user's question.
export default function addCountryRoutes(app) {
  app.post('/api/countries', (req, res) => {
    const question = typeof req.body?.question === 'string' ? req.body.question.trim() : ''
    if (!question || question.length > 140) return res.status(400).json({ error: 'Enter a question of up to 140 characters.' })
    res.json({
      title: question.slice(0, 80),
      description: 'AI is not connected yet.',
      selectedCountries: [],
      sources: [],
    })
  })
}

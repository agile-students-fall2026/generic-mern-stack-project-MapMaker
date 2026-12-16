import { expect } from 'chai'
import { createApp } from '../app.js'
import { registerUser } from './testSession.js'

describe('Invalid AI replies', () => {
  let server
  let url
  let cookie
  let response
  let savedAnswers

  before(async () => {
    const anthropic = { messages: { create: async () => response } }
    server = createApp(undefined, anthropic, async (answer) => {
      savedAnswers.push(answer)
      return false
    }).listen(0, '127.0.0.1')
    await new Promise(resolve => server.once('listening', resolve))
    url = `http://127.0.0.1:${server.address().port}`
    cookie = await registerUser(url)
  })

  after(done => server.close(done))
  beforeEach(() => { savedAnswers = [] })

  async function post(path, body) {
    const res = await fetch(url + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify(body)
    })
    return { status: res.status, data: await res.json() }
  }

  const invalid = [
    ['null JSON', null],
    ['missing countries', { answer: 'Done.' }],
    ['countries as text', { answer: 'Done.', countries: 'FRA' }],
    ['non-string country', { answer: 'Done.', countries: [123] }],
    ['missing answer', { countries: ['FRA'] }],
    ['non-string answer', { answer: 123, countries: ['FRA'] }],
    ['empty answer', { answer: '  ', countries: ['FRA'] }],
    ['unexpected field', { answer: 'Done.', countries: ['FRA'], extra: true }],
  ]

  for (const [description, value] of invalid) {
    it(`rejects ${description} without changing a map or saving an answer`, async () => {
      response = { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(value) }] }
      const chat = await post('/api/chat', { message: 'Add France', selectedCountries: ['JPN'] })
      const answer = await post('/api/countries', { question: 'Which countries are in Europe?' })
      expect(chat).to.deep.equal({ status: 502, data: { error: 'The AI did not answer. Please try again.' } })
      expect(answer).to.deep.equal(chat)
      expect(savedAnswers).to.deep.equal([])
    })
  }

  it('rejects an incomplete reply even if its text parses', async () => {
    response = { stop_reason: 'max_tokens', content: [{ type: 'text', text: '{"answer":"Done.","countries":[]}' }] }
    const result = await post('/api/chat', { message: 'Add France', selectedCountries: ['JPN'] })
    expect(result.status).to.equal(502)
  })

  it('allows a valid request to clear all countries', async () => {
    response = { stop_reason: 'end_turn', content: [{ type: 'text', text: '{"answer":"Removed all countries.","countries":[]}' }] }
    const result = await post('/api/chat', { message: 'Remove all countries', selectedCountries: ['JPN'] })
    expect(result).to.deep.equal({ status: 200, data: { reply: 'Removed all countries.', selectedCountries: [] } })
  })
})

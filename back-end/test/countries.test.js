import { expect } from 'chai'
import { createApp } from '../app.js'
import { registerUser } from './testSession.js'

describe('Country answers', () => {
  let server
  let url
  let cookie

  before(async () => {
    server = createApp().listen(0, '127.0.0.1')
    await new Promise(resolve => server.once('listening', resolve))
    url = `http://127.0.0.1:${server.address().port}`
    cookie = await registerUser(url)
  })

  after((done) => {
    server.close(done)
  })

  async function ask(question, session = cookie) {
    const response = await fetch(url + '/api/countries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: session },
      body: JSON.stringify({ question })
    })

    return { status: response.status, data: await response.json() }
  }

  it('answers a question with a title and lists', async () => {
    const response = await ask('Which countries drive on the left?')

    expect(response.status).to.equal(200)
    expect(response.data.title).to.equal('Which countries drive on the left?')
    expect(response.data.selectedCountries).to.be.an('array')
    expect(response.data.sources).to.be.an('array')
  })

  it('rejects an empty question', async () => {
    expect((await ask('   ')).status).to.equal(400)
  })

  it('rejects a question longer than 140 characters', async () => {
    expect((await ask('a'.repeat(141))).status).to.equal(400)
  })

  it('requires the user to be signed in', async () => {
    expect((await ask('Which countries drive on the left?', '')).status).to.equal(401)
  })
})

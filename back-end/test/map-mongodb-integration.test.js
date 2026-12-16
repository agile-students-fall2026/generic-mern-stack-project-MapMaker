import { expect } from 'chai'
import mongoose from 'mongoose'
import { randomUUID } from 'node:crypto'
import { createApp } from '../app.js'
import { registerUser } from './testSession.js'
import Map from '../models/MapModel.js'
import User from '../models/User.js'
import Answer from '../models/Answer.js'

// Run with MAP_TEST_MONGODB_URI=mongodb://127.0.0.1:27017 npm test.
// This suite creates and removes its own randomly named test database.
describe('MongoDB map editor integration', function () {
  this.timeout(30000)

  const uri = process.env.MAP_TEST_MONGODB_URI
  const dbName = 'mapmaker_editor_test_' + randomUUID().replaceAll('-', '')
  const secret = randomUUID()
  let server, base, connected = false
  const anthropic = {
    messages: {
      create: async () => ({
        stop_reason: 'end_turn',
        content: [{ type: 'text', text: JSON.stringify({
          answer: 'Canada and Mexico.',
          countries: ['CAN', 'MEX'],
        }) }],
      }),
    },
  }

  async function start() {
    await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 })
    connected = true
    server = createApp(secret, anthropic).listen(0, '127.0.0.1')
    await new Promise(resolve => server.once('listening', resolve))
    base = 'http://127.0.0.1:' + server.address().port
  }

  async function stop() {
    if (server) {
      await new Promise(resolve => server.close(resolve))
      server = undefined
    }
    await mongoose.disconnect()
  }

  async function request(cookie, path, method = 'GET', body) {
    const response = await fetch(base + '/api' + path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return {
      status: response.status,
      data: response.status === 204 ? null : await response.json(),
    }
  }

  before(async function () {
    if (!uri) this.skip()
    if (mongoose.connection.readyState !== 0) {
      throw new Error('Run MongoDB map tests with no existing database connection.')
    }
    await start()
  })

  after(async function () {
    if (!connected) return
    try {
      if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 })
      }
      if (mongoose.connection.name !== dbName) {
        throw new Error('Refusing to drop anything except the isolated test database.')
      }
      await mongoose.connection.dropDatabase()
    } finally {
      await stop()
    }
  })

  it('keeps two accounts and their maps separate through sharing, edits and a restart', async () => {
    const owner = await registerUser(base, 'owner@example.com', 'Owner')
    const recipient = await registerUser(base, 'recipient@example.com', 'Recipient')
    expect(await User.countDocuments()).to.equal(2)

    const question = 'Which countries are in the example?'
    const generated = await request(owner, '/countries', 'POST', { question })
    expect(generated.status).to.equal(200)
    expect(await Answer.countDocuments()).to.equal(1)
    const created = await request(owner, '/maps', 'POST', {
      name: 'Owner map', answerId: generated.data.answerId,
    })
    const ownMap = await request(recipient, '/maps', 'POST', {
      name: 'Recipient map', selectedCountries: ['FRA'], styleId: 'blush',
    })
    expect(created.status).to.equal(201)
    expect(ownMap.status).to.equal(201)
    expect(created.data.id).to.equal(ownMap.data.id)
    expect(created.data._id).not.to.equal(ownMap.data._id)

    const sharedPath = '/maps/' + created.data._id
    const recipientPath = '/maps/' + ownMap.data._id
    expect((await request(recipient, sharedPath)).status).to.equal(404)
    expect((await request(recipient, sharedPath + '/sources')).status).to.equal(404)
    expect((await request(recipient, sharedPath, 'PATCH', { title: 'Denied' })).status).to.equal(404)
    expect((await request(owner, recipientPath)).status).to.equal(404)
    expect((await request(recipient, '/maps/shared')).data).to.deep.equal([])

    expect((await request(owner, '/maps/' + created.data.id + '/share', 'POST', {
      email: 'recipient@example.com',
    })).status).to.equal(200)
    const shared = await request(recipient, '/maps/shared')
    expect(shared.data.map(map => map._id)).to.deep.equal([created.data._id])
    expect((await request(recipient, sharedPath)).data.title).to.equal('Owner map')
    expect((await request(recipient, '/maps/' + ownMap.data.id)).data.title).to.equal('Recipient map')

    const edits = {
      title: 'Shared map edited',
      subtitle: 'A saved subtitle',
      legendLabels: ['Selected', 'Other'],
      styleId: 'forest',
      selectedCountries: ['CAN'],
    }
    expect((await request(recipient, sharedPath, 'PATCH', {
      title: edits.title, subtitle: edits.subtitle, legendLabels: edits.legendLabels,
    })).status).to.equal(200)
    expect((await request(recipient, sharedPath, 'POST', { styleId: edits.styleId })).status).to.equal(200)
    expect((await request(recipient, sharedPath, 'PATCH', { selectedCountries: edits.selectedCountries })).status).to.equal(200)
    expect((await request(recipient, sharedPath, 'PATCH', { selectedCountries: ['ZZZ'] })).status).to.equal(400)
    expect((await request(recipient, sharedPath, 'DELETE')).status).to.equal(404)
    expect((await request(recipient, sharedPath + '/share', 'POST', { email: 'other@example.com' })).status).to.equal(404)

    // Restart both the application and its database connection.
    await stop()
    await start()

    const saved = await request(owner, sharedPath)
    expect(saved.status).to.equal(200)
    for (const [field, value] of Object.entries(edits)) {
      expect(saved.data[field]).to.deep.equal(value)
    }
    expect(saved.data.name).to.equal(edits.title)
    expect((await request(recipient, sharedPath)).data).to.deep.equal(saved.data)
    const sources = await request(recipient, sharedPath + '/sources')
    expect(sources.status).to.equal(200)
    expect(sources.data.title).to.equal('Natural Earth')
    expect(sources.data.research.question).to.equal(question)
    expect(sources.data.research.selectedCountries).to.deep.equal(['CAN', 'MEX'])

    const untouched = await request(recipient, recipientPath)
    expect(untouched.data.title).to.equal('Recipient map')
    expect(untouched.data.selectedCountries).to.deep.equal(['FRA'])
    expect(untouched.data.styleId).to.equal('blush')
    expect((await request(recipient, recipientPath + '/sources')).data.research).to.equal(null)
    expect((await request(recipient, '/maps')).data.map(map => map._id)).to.deep.equal([ownMap.data._id])
    expect((await request(recipient, '/maps/shared')).data.map(map => map._id)).to.deep.equal([created.data._id])
    expect(await Map.countDocuments()).to.equal(2)
  })
})

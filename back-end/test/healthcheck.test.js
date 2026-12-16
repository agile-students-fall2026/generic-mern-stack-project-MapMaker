import { expect } from 'chai'
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../healthcheck.js', import.meta.url))

function check(port) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [script], {
      env: { ...process.env, PORT: String(port) },
      stdio: 'ignore',
    })
    child.on('error', reject)
    child.on('exit', resolve)
  })
}

async function serve(handler, run) {
  const server = createServer(handler)
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  try {
    return await run(server.address().port)
  } finally {
    server.closeAllConnections()
    await new Promise(resolve => server.close(resolve))
  }
}

describe('Container healthcheck', function () {
  this.timeout(6000)

  it('passes when the application health endpoint responds', async () => {
    const code = await serve((req, res) => {
      expect(req.url).to.equal('/api/health')
      res.end('{"ok":true}')
    }, check)
    expect(code).to.equal(0)
  })

  for (const [description, status, body] of [
    ['unavailable application', 503, '{"ok":false}'],
    ['unhealthy response', 200, '{"ok":false}'],
    ['unrelated response', 200, '<html>not the application</html>'],
  ]) {
    it(`fails for ${description}`, async () => {
      const code = await serve((req, res) => {
        res.statusCode = status
        res.end(body)
      }, check)
      expect(code).to.equal(1)
    })
  }

  it('fails rather than hanging if the server never responds', async () => {
    const code = await serve(() => {}, check)
    expect(code).to.equal(1)
  })

  it('fails if the application is not listening', async () => {
    const port = await serve(() => {}, port => port)
    expect(await check(port)).to.equal(1)
  })
})

import bcrypt from 'bcryptjs'
import { randomBytes, createHash, randomUUID } from 'node:crypto'
import { SignJWT, jwtVerify } from 'jose'

export default function addAuthRoutes(app, jwtSecret) {
  const users = [] // Sprint 2 mock storage; accounts disappear when the server restarts.
  const resetTokens = new Map()
  const secret = new TextEncoder().encode(jwtSecret)
  const cookie = { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/' }

  function publicUser(user) {
    return { id: user.id, username: user.username }
  }

  async function signIn(res, user, status, message) {
    const token = await new SignJWT({ version: user.tokenVersion })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(user.id)
      .setIssuer('mapmaker')
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(secret)
    res.cookie('mapmaker_token', token, { ...cookie, maxAge: 60 * 60 * 1000 })
    res.set('Cache-Control', 'no-store').status(status).json({ message, ...publicUser(user) })
  }

  async function requireAuth(req, res, next) {
    res.set('Cache-Control', 'no-store')
    try {
      const token = req.headers.cookie?.split(';').map(part => part.trim())
        .find(part => part.startsWith('mapmaker_token='))?.slice('mapmaker_token='.length)
      const { payload } = await jwtVerify(token, secret, {
        algorithms: ['HS256'], issuer: 'mapmaker', requiredClaims: ['sub', 'exp', 'iat'],
      })
      const user = users.find(user => user.id === payload.sub && user.tokenVersion === payload.version)
      if (user) {
        req.user = user
        return next()
      }
    } catch {
      // Missing, invalid or expired token.
    }
    return res.status(401).json({ message: 'Please sign in.' })
  }

  app.post(['/api/register', '/api/auth/register'], async (req, res) => {
    const { username, email, password } = req.body || {}

    if (typeof username !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Please complete all fields.' })
    }

    if (!username.trim() || !email.includes('@') || password.length < 8) {
      return res.status(400).json({
        message: 'Enter a name, valid email, and password of at least 8 characters.'
      })
    }

    const cleanEmail = email.trim().toLowerCase()
    if (users.some(user => user.email === cleanEmail)) {
      return res.status(409).json({ message: 'This email is already registered.' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    if (users.some(user => user.email === cleanEmail)) {
      return res.status(409).json({ message: 'This email is already registered.' })
    }
    const user = { id: randomUUID(), username: username.trim(), email: cleanEmail, passwordHash, tokenVersion: 0 }
    users.push(user)
    await signIn(res, user, 201, 'Account created.')
  })

  app.post(['/api/login', '/api/auth/login'], async (req, res) => {
    const { email, password } = req.body || {}
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Enter your email and password.' })
    }

    const user = users.find(user => user.email === email.trim().toLowerCase())
    const validPassword = user && await bcrypt.compare(password, user.passwordHash)
    if (!validPassword) {
      return res.status(401).json({ message: 'Incorrect email or password.' })
    }

    await signIn(res, user, 200, 'Signed in.')
  })

  app.get('/api/auth/me', requireAuth, (req, res) => res.json(publicUser(req.user)))
  app.post('/api/auth/logout', requireAuth, (req, res) => {
    req.user.tokenVersion++
    res.clearCookie('mapmaker_token', cookie).sendStatus(204)
  })

  app.post('/api/forgot-password', (req, res) => {
    const { email } = req.body || {}

    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({
        message: 'Please enter your email.'
      })
    }

    const user = users.find(
      user => user.email === email.trim().toLowerCase()
    )

    if (user) {
      const token = randomBytes(32).toString('hex')
      const tokenHash = createHash('sha256').update(token).digest('hex')

      resetTokens.set(tokenHash, {
        email: user.email,
        expires: Date.now() + 15 * 60 * 1000
      })

      console.log(
        'Development password reset link: http://localhost:5173/reset-password?token=' + token
      )
    }

    res.json({
      message: 'If the account exists, check the backend terminal for the development reset link.'
    })
  })

  app.post('/api/reset-password', async (req, res) => {
    const { token, newPassword } = req.body || {}

    if (
      typeof token !== 'string' ||
      typeof newPassword !== 'string' ||
      newPassword.length < 8
    ) {
      return res.status(400).json({
        message: 'Invalid request or password is too short.'
      })
    }

    const tokenHash = createHash('sha256').update(token).digest('hex')
    const reset = resetTokens.get(tokenHash)

    if (!reset || Date.now() > reset.expires) {
      resetTokens.delete(tokenHash)
      return res.status(400).json({
        message: 'Reset link is invalid or expired.'
      })
    }

    const user = users.find(user => user.email === reset.email)

    if (!user) {
      resetTokens.delete(tokenHash)
      return res.status(400).json({
        message: 'Reset link is invalid.'
      })
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10)
    user.tokenVersion++

    for (const [key, value] of resetTokens) {
      if (value.email === user.email) {
        resetTokens.delete(key)
      }
    }

    res.json({
      message: 'Password successfully updated.'
    })
  })

  return requireAuth
}

const port = process.env.PORT || 3001

try {
  const response = await fetch(`http://127.0.0.1:${port}/api/health`, {
    signal: AbortSignal.timeout(3000),
  })
  if (!response.ok || (await response.json()).ok !== true) process.exitCode = 1
} catch {
  process.exitCode = 1
}

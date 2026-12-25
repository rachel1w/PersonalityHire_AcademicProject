// Starts the backend and the frontend together: `npm run dev` in the project root.
// Both listen only on this computer (127.0.0.1). Ctrl+C stops both.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createServer } from 'node:net'
import { join } from 'node:path'
import { createInterface } from 'node:readline'

const root = join(import.meta.dirname, '..')
const backendDir = join(root, 'backend')
const frontendDir = join(root, 'frontend')

const python =
  process.platform === 'win32'
    ? join(backendDir, '.venv', 'Scripts', 'python.exe')
    : join(backendDir, '.venv', 'bin', 'python')
const vite = join(frontendDir, 'node_modules', 'vite', 'bin', 'vite.js')

const missing = []
if (!existsSync(python)) missing.push('backend/.venv is missing: do the backend setup in README.md')
if (!existsSync(vite)) missing.push('frontend/node_modules is missing: run "npm ci" in frontend/')
if (missing.length > 0) {
  for (const message of missing) console.error(message)
  process.exit(1)
}

const servers = [
  {
    label: 'backend',
    port: 8000,
    command: python,
    args: ['-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', '8000'],
    cwd: backendDir,
  },
  {
    label: 'frontend',
    port: 5173,
    command: process.execPath,
    args: [vite],
    cwd: frontendDir,
  },
]

function isPortFree(port) {
  return new Promise((resolve) => {
    const probe = createServer()
    probe.once('error', () => resolve(false))
    probe.once('listening', () => probe.close(() => resolve(true)))
    probe.listen(port, '127.0.0.1')
  })
}

for (const server of servers) {
  if (!(await isPortFree(server.port))) {
    console.error(
      `Port ${server.port} (${server.label}) is already in use. ` +
        'Another dev server is probably still running: stop it with Ctrl+C in its terminal, or close that terminal.',
    )
    process.exit(1)
  }
}

const running = []
let stopping = false

// On Windows, .venv\Scripts\python.exe is a launcher that starts the real Python as a
// second process, so stop the whole process tree, not only the process we started.
function stopChild(child) {
  if (child.exitCode !== null || child.pid === undefined) return
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
  } else {
    child.kill()
  }
}

function stopAll(exitCode) {
  if (stopping) return
  stopping = true
  for (const child of running) stopChild(child)
  process.exitCode = exitCode
}

function printWithLabel(stream, label, output) {
  createInterface({ input: stream }).on('line', (line) => output.write(`[${label}] ${line}\n`))
}

for (const server of servers) {
  const child = spawn(server.command, server.args, { cwd: server.cwd, stdio: ['ignore', 'pipe', 'pipe'] })
  running.push(child)
  printWithLabel(child.stdout, server.label, process.stdout)
  printWithLabel(child.stderr, server.label, process.stderr)
  child.on('error', (error) => {
    console.error(`[${server.label}] could not start: ${error.message}`)
    stopAll(1)
  })
  child.on('exit', (code) => {
    if (!stopping) {
      console.error(`[${server.label}] stopped (exit code ${code}). Stopping the other one too.`)
      stopAll(code ?? 1)
    }
  })
}

process.on('SIGINT', () => stopAll(0))
process.on('SIGTERM', () => stopAll(0))

console.log('Starting backend on http://127.0.0.1:8000 and frontend on http://127.0.0.1:5173. Press Ctrl+C to stop both.')

// Bootstrap a demo administrator only in the loopback Firebase Auth emulator.
import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const port = process.env.AUTH_EMULATOR_PORT
if (!['9099', '9198'].includes(port)) throw new Error('Expected the local emulator.')
const file = process.argv[2]
if (!existsSync(file)) writeFileSync(file, randomBytes(18).toString('base64url') + '\n', { mode: 0o600, flag: 'wx' })
const password = readFileSync(file, 'utf8').trim()

async function authenticate(action) {
  const url = `http://127.0.0.1:${port}/identitytoolkit.googleapis.com/v1/accounts:${action}?key=demo-key`
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@analog.test', password, returnSecureToken: true }),
    signal: AbortSignal.timeout(5000),
    redirect: 'error',
  })
  return response.json()
}

let account = await authenticate('signUp')
if (account.error?.message === 'EMAIL_EXISTS') account = await authenticate('signInWithPassword')
if (!account.localId) throw new Error('Could not initialize the emulator administrator.')
console.log(account.localId)

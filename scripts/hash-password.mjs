import { pbkdf2Sync, randomBytes } from 'node:crypto'

function base64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
}

const password = process.argv[2]

if (!password) {
  console.error('Usage: node scripts/hash-password.mjs "your-password"')
  process.exit(1)
}

const salt = base64Url(randomBytes(16))
const hash = pbkdf2Sync(password, salt, 210000, 32, 'sha256')

console.log(`pbkdf2_sha256$210000$${salt}$${base64Url(hash)}`)

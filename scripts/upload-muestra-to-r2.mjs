/**
 * One-time script: uploads the 19 sample photos from private/muestra/ to Cloudflare R2.
 * Run once before deploying to Cloudflare Pages.
 *
 * Usage:
 *   node scripts/upload-muestra-to-r2.mjs
 *
 * Requires these env vars in .env.local:
 *   R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME
 */

import { S3Client, PutObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3'
import { readFile } from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { readFileSync } from 'fs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dirname, '..')

// Load .env.local manually (no dotenv dependency needed)
const envPath = path.join(ROOT, '.env.local')
const envLines = readFileSync(envPath, 'utf-8').split('\n')
const env = {}
for (const line of envLines) {
  const [key, ...rest] = line.split('=')
  if (key && rest.length) env[key.trim()] = rest.join('=').trim()
}

const ACCOUNT_ID   = env.R2_ACCOUNT_ID
const ACCESS_KEY   = env.R2_ACCESS_KEY_ID
const SECRET_KEY   = env.R2_SECRET_ACCESS_KEY
const BUCKET       = env.R2_BUCKET_NAME

if (!ACCOUNT_ID || !ACCESS_KEY || !SECRET_KEY || !BUCKET) {
  console.error('Missing R2 credentials in .env.local')
  process.exit(1)
}

const client = new S3Client({
  region: 'auto',
  endpoint: `https://${ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: ACCESS_KEY, secretAccessKey: SECRET_KEY },
})

const TOTAL = 19

async function fileExistsInR2(key) {
  try {
    await client.send(new HeadObjectCommand({ Bucket: BUCKET, Key: key }))
    return true
  } catch {
    return false
  }
}

async function main() {
  console.log(`Uploading ${TOTAL} sample photos to R2 bucket "${BUCKET}"...\n`)

  let uploaded = 0
  let skipped = 0

  for (let i = 1; i <= TOTAL; i++) {
    const filename = `muestra-${i}.jpg`
    const key = `muestra/${filename}`
    const localPath = path.join(ROOT, 'private', 'muestra', filename)

    const exists = await fileExistsInR2(key)
    if (exists) {
      console.log(`  [skip] ${key} — already in R2`)
      skipped++
      continue
    }

    const body = await readFile(localPath)
    await client.send(new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: body,
      ContentType: 'image/jpeg',
    }))

    console.log(`  [ok]   ${key}`)
    uploaded++
  }

  console.log(`\nDone. Uploaded: ${uploaded}, Skipped (already existed): ${skipped}`)
}

main().catch((err) => {
  console.error('Upload failed:', err.message)
  process.exit(1)
})

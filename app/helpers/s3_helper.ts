import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import Env from '#start/env'
import fs from 'node:fs'
import { randomUUID } from 'node:crypto'

const s3Client = new S3Client({
  region: Env.get('S3_REGION'),
  credentials: {
    accessKeyId: Env.get('S3_ACCESS_KEY'),
    secretAccessKey: Env.get('S3_SECRET_KEY'),
  },
})

function normalizeBaseUrl(baseUrl: string) {
  return baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl
}

export async function uploadToS3(file: any, folder = 'thumbnail') {
  if (!file?.tmpPath) {
    throw new Error('File not found')
  }

  const fileBuffer = fs.readFileSync(file.tmpPath)
  const ext = (file.extname || 'bin').toLowerCase()
  const key = `${folder}/${Date.now()}-${randomUUID()}.${ext}`
  const contentType = file.type && file.subtype ? `${file.type}/${file.subtype}` : 'application/octet-stream'

  try {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: Env.get('S3_BUCKET'),
        Key: key,
        Body: fileBuffer,
        ContentType: contentType,
      })
    )

    return {
      secureUrl: `${normalizeBaseUrl(Env.get('S3_URL'))}/${key}`,
      publicId: key,
    }
  } catch {
    throw new Error('Failed to upload thumbnail to S3')
  }
}

export async function deleteFromS3(publicId: string) {
  if (!publicId) {
    return
  }

  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: Env.get('S3_BUCKET'),
      Key: publicId,
    })
  )
}

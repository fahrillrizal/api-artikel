import fs from 'node:fs'
import { cuid } from '@adonisjs/core/helpers'
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import Env from '#start/env'
import app from '@adonisjs/core/services/app'

export default class Helper {
  s3 = new S3Client({
    region: Env.get('S3_REGION'),
    credentials: {
      accessKeyId: Env.get('S3_ACCESS_KEY'),
      secretAccessKey: Env.get('S3_SECRET_KEY'),
    },
  })

  async uploadLocal(file: any, folder: string) {
    try {
      if (!file) return null
      const filename = `${cuid()}.${file.extname}`
      const uploadPath = app.publicPath(`uploads/${folder}`)
      fs.mkdirSync(uploadPath, { recursive: true })

      await file.move(uploadPath, {
        name: filename,
        overwrite: true,
      })

      return `/uploads/${folder}/${filename}`
    } catch (error) {
      throw error
    }
  }

  async deleteLocal(oldFilePath: string | null) {
    if (!oldFilePath) return
    const absolutePath = app.makePath(`public${oldFilePath}`)

    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath)
    }
  }

  async uploadS3(file: any, folder: string) {
    try {
      if (!file || !file.tmpPath) {
        throw new Error('File tmpPath tidak ditemukan — multipart belum di-parse')
      }
      const filename = `${folder}/${cuid()}_${this.cleanFileName(file.clientName)}`
      const stream = fs.createReadStream(file.tmpPath)

      await this.s3.send(
        new PutObjectCommand({
          Bucket: Env.get('S3_BUCKET'),
          Key: filename,
          Body: stream,
          ContentType: file.headers['content-type'],
        })
      )

      return filename
    } catch (error) {
      throw error
    }
  }

  async deleteS3(key: string) {
    try {
      if (!key) return false

      await this.s3.send(
        new DeleteObjectCommand({
          Bucket: Env.get('S3_BUCKET'),
          Key: key,
        })
      )
    } catch (error) {
      throw error
    }
  }

  cleanFileName(name: string) {
    return name
      .trim()
      .replace(/\s+/g, '_')
      .replace(/[^a-zA-Z0-9._-]/g, '')
      .toLowerCase()
  }
}

import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'

const UPLOAD_DIR = '/tmp/nyaysetu-uploads'

export async function POST(request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file')

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Ensure upload directory exists
    await mkdir(UPLOAD_DIR, { recursive: true })

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const ext = path.extname(file.name) || '.pdf'
    const fileName = `${uuidv4()}${ext}`
    const filePath = path.join(UPLOAD_DIR, fileName)

    await writeFile(filePath, buffer)

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || ''
    const url = `${baseUrl}/api/uploads/${fileName}`

    return NextResponse.json({ url, fileName })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 })
  }
}

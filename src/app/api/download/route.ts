import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'

const DOWNLOADS_DIR = path.join(process.cwd(), 'downloads')

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const file = searchParams.get('file')
    const name = searchParams.get('name')

    if (!file) {
      return NextResponse.json({ error: 'File parameter is required' }, { status: 400 })
    }

    // Security: prevent path traversal
    const sanitizedFile = file.replace(/\.\./g, '').replace(/\//g, '')
    const filePath = path.join(DOWNLOADS_DIR, sanitizedFile)

    // Check if file exists
    try {
      await fs.access(filePath)
    } catch {
      return NextResponse.json({ error: 'File not found' }, { status: 404 })
    }

    // Read file
    const fileBuffer = await fs.readFile(filePath)
    
    // Determine content type
    const ext = path.extname(filePath).toLowerCase()
    const contentType = ext === '.mp3' ? 'audio/mpeg' : 
                        ext === '.wav' ? 'audio/wav' : 
                        'application/octet-stream'

    // Create response with file
    const response = new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${name || sanitizedFile}"`,
        'Content-Length': fileBuffer.length.toString(),
        'Cache-Control': 'no-cache',
      },
    })

    // Delete file after sending (optional cleanup)
    // We'll clean up old files periodically instead

    return response

  } catch (error) {
    console.error('Download error:', error)
    return NextResponse.json({ error: 'Download failed' }, { status: 500 })
  }
}

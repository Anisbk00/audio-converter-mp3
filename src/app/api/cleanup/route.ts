import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'

const DOWNLOADS_DIR = path.join(process.cwd(), 'downloads')
const MAX_FILE_AGE_MS = 60 * 60 * 1000 // 1 hour

export async function GET() {
  try {
    const files = await fs.readdir(DOWNLOADS_DIR)
    const now = Date.now()
    let deletedCount = 0

    for (const file of files) {
      const filePath = path.join(DOWNLOADS_DIR, file)
      try {
        const stats = await fs.stat(filePath)
        const fileAge = now - stats.mtimeMs
        
        if (fileAge > MAX_FILE_AGE_MS) {
          await fs.unlink(filePath)
          deletedCount++
        }
      } catch {
        // File might be in use or already deleted
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: `Cleaned up ${deletedCount} old files` 
    })
  } catch (error) {
    console.error('Cleanup error:', error)
    return NextResponse.json({ success: false, error: 'Cleanup failed' }, { status: 500 })
  }
}

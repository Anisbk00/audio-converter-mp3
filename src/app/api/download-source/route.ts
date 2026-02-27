// Download Source Code API - Returns a zip of the project
import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'

export async function GET() {
  try {
    const projectDir = process.cwd()
    const zipPath = path.join(projectDir, 'audio-converter.zip')
    
    // Check if ZIP exists, if not return error with instructions
    try {
      await fs.access(zipPath)
    } catch {
      return new NextResponse(`
# Audio Converter - Source Code

## Quick Start

1. Copy the project files manually or clone from the repository

## Required Files Structure:
- src/ (all source code)
- prisma/ (database schema)
- public/ (static assets)
- package.json
- tsconfig.json
- next.config.ts
- tailwind.config.ts
- .env.example

## Installation:

\`\`\`bash
bun install
cp .env.example .env
bun run dev
\`\`\`

## Prerequisites:
- Node.js v18+
- bun
- yt-dlp (pip install yt-dlp)
- deno (curl -fsSL https://deno.land/install.sh | sh)
- ffmpeg (brew install ffmpeg or apt install ffmpeg)

See README.md for full instructions.
`, {
        headers: {
          'Content-Type': 'text/markdown',
          'Content-Disposition': 'attachment; filename="INSTALL.md"',
        },
      })
    }
    
    // Read the zip file
    const zipBuffer = await fs.readFile(zipPath)
    
    // Return the zip file
    return new NextResponse(zipBuffer, {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename="audio-converter.zip"',
        'Content-Length': zipBuffer.length.toString(),
      },
    })
  } catch (error) {
    console.error('Failed to download source:', error)
    return NextResponse.json({ 
      error: 'Failed to download source. Please try again.' 
    }, { status: 500 })
  }
}

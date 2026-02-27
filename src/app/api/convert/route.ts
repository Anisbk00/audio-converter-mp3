// Audio Converter API - YouTube & SoundCloud to MP3/WAV
import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import fs from 'fs/promises'
import path from 'path'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

const DOWNLOADS_DIR = path.join(process.cwd(), 'downloads')
const YTDLP_PATH = path.join(process.env.HOME || '/home/z', '.local/bin/yt-dlp')
const DENO_PATH = path.join(process.env.HOME || '/home/z', '.deno/bin/deno')

// Ensure downloads directory exists
async function ensureDownloadsDir() {
  try {
    await fs.mkdir(DOWNLOADS_DIR, { recursive: true })
  } catch {
    // Directory already exists
  }
}

interface TrackInfo {
  title: string
  artist?: string
  duration?: number
  thumbnail?: string
}

interface ConvertRequest {
  url: string
  format: 'mp3' | 'wav'
  quality: string
  step: 'info' | 'convert'
  jobId?: string
}

// Extract video ID from YouTube URL
function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/
  ]
  
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

// Detect platform from URL
function getPlatform(url: string): 'youtube' | 'soundcloud' | 'spotify' | 'unknown' {
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube'
  if (url.includes('soundcloud.com')) return 'soundcloud'
  if (url.includes('spotify.com')) return 'spotify'
  return 'unknown'
}

// Sanitize filename
function sanitizeFilename(name: string): string {
  return name
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, 200)
}

// Get YouTube info using noembed
async function getYouTubeInfo(videoId: string): Promise<TrackInfo> {
  try {
    const response = await fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`)
    const data = await response.json()
    
    return {
      title: data.title || 'Unknown Title',
      artist: data.author_name || 'Unknown Artist',
      thumbnail: data.thumbnail_url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    }
  } catch {
    return {
      title: 'Unknown Title',
      artist: 'Unknown Artist',
      thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    }
  }
}

// Get SoundCloud info - try multiple methods
async function getSoundCloudInfo(url: string): Promise<TrackInfo> {
  // Method 1: Try noembed
  try {
    const response = await fetch(`https://noembed.com/embed?url=${encodeURIComponent(url)}`)
    const data = await response.json()
    
    if (data.title && !data.error) {
      return {
        title: data.title,
        artist: data.author_name || 'Unknown Artist',
        thumbnail: data.thumbnail_url,
      }
    }
  } catch {
    // Continue to next method
  }
  
  // Method 2: Try oembed directly
  try {
    const response = await fetch(`https://soundcloud.com/oembed?url=${encodeURIComponent(url)}&format=json`)
    const data = await response.json()
    
    if (data.title) {
      return {
        title: data.title,
        artist: data.author_name || 'Unknown Artist',
        thumbnail: data.thumbnail_url,
      }
    }
  } catch {
    // Continue to next method
  }
  
  // Fallback
  return {
    title: 'SoundCloud Track',
    artist: 'Unknown Artist',
  }
}

// Download using yt-dlp
async function downloadWithYtDlp(url: string, format: string, quality: string, outputPath: string, platform: string): Promise<{ success: boolean; error?: string }> {
  // Set up environment with deno in PATH
  const env = { 
    ...process.env, 
    PATH: `${path.dirname(DENO_PATH)}:${path.dirname(YTDLP_PATH)}:${process.env.PATH}`,
  }
  
  const qualityArg = format === 'wav' ? '' : `--audio-quality ${quality}K`
  // Explicitly specify deno runtime path and enable remote components for YouTube JavaScript extraction
  const jsRuntimeArg = `--js-runtimes deno:${DENO_PATH} --remote-components ejs:github`
  const cmd = `${YTDLP_PATH} ${jsRuntimeArg} --no-playlist -f "bestaudio/best" -x --audio-format ${format} ${qualityArg} -o "${outputPath}" "${url}" 2>&1`
  
  try {
    console.log(`Downloading from ${platform}...`)
    const { stdout, stderr } = await execAsync(cmd, { timeout: 180000, env })
    
    // Check if file exists
    try {
      await fs.access(outputPath)
      console.log(`Successfully downloaded: ${outputPath}`)
      return { success: true }
    } catch {
      // Check for file with different extension (yt-dlp sometimes changes it)
      const dir = path.dirname(outputPath)
      const baseName = path.basename(outputPath, path.extname(outputPath))
      const files = await fs.readdir(dir)
      const matchingFile = files.find(f => f.startsWith(baseName))
      
      if (matchingFile) {
        // Rename to expected output
        const actualPath = path.join(dir, matchingFile)
        await fs.rename(actualPath, outputPath)
        console.log(`Renamed ${matchingFile} to ${path.basename(outputPath)}`)
        return { success: true }
      }
      
      return { success: false, error: 'Download completed but file not found' }
    }
  } catch (e: unknown) {
    // Get the full output from the error
    const errorObj = e as { message?: string; stdout?: string; stderr?: string }
    const fullOutput = errorObj.stdout || errorObj.stderr || errorObj.message || 'Unknown error'
    console.log(`Download error:`, fullOutput.substring(0, 500))
    
    // Check for specific error patterns
    if (fullOutput.includes('Sign in to confirm') || fullOutput.includes('bot')) {
      return { 
        success: false, 
        error: 'This video is protected by YouTube and cannot be downloaded. Try: 1) A different video 2) Use the "YouTube Demo" button 3) Run this app locally for full access.' 
      }
    }
    
    if (fullOutput.includes('Video unavailable') || fullOutput.includes('Private video')) {
      return { success: false, error: 'This content is unavailable or private.' }
    }
    
    if (fullOutput.includes('404') || fullOutput.includes('Not Found')) {
      return { success: false, error: 'Track not found. The URL may be incorrect or the track may have been removed.' }
    }
    
    return { success: false, error: 'Download failed. This video may be protected or unavailable.' }
  }
}

// Download SoundCloud using puppeteer as fallback
async function downloadSoundCloudPuppeteer(url: string, outputPath: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Use dynamic import for puppeteer
    const puppeteer = await import('puppeteer')
    
    const browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-gpu',
        '--autoplay-policy=no-user-gesture-required',
      ],
    })
    
    const page = await browser.newPage()
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36')
    await page.setViewport({ width: 1920, height: 1080 })
    
    let audioUrl: string | null = null
    
    // Listen for responses to find audio URL
    page.on('response', async (response: { url: () => string }) => {
      const resUrl = response.url()
      if (resUrl.includes('sndcdn.com') && (resUrl.includes('.mp3') || resUrl.includes('.m3u8') || resUrl.includes('audio'))) {
        console.log('Found audio URL in response')
        audioUrl = resUrl
      }
    })
    
    console.log('Loading SoundCloud page...')
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 })
    
    // Wait for page to load
    await new Promise(r => setTimeout(r, 5000))
    
    // Try to get audio source from page
    const pageAudioUrl = await page.evaluate(() => {
      const audio = document.querySelector('audio')
      return audio && audio.src ? audio.src : null
    })
    
    if (pageAudioUrl) {
      audioUrl = pageAudioUrl
    }
    
    await browser.close()
    
    if (!audioUrl) {
      return { success: false, error: 'Could not find audio stream. SoundCloud may be blocking this request.' }
    }
    
    // Download the audio file
    console.log('Downloading audio from:', audioUrl.substring(0, 100) + '...')
    const response = await fetch(audioUrl)
    
    if (!response.ok) {
      return { success: false, error: 'Failed to download audio stream' }
    }
    
    const buffer = Buffer.from(await response.arrayBuffer())
    await fs.writeFile(outputPath, buffer)
    
    return { success: true }
    
  } catch (e) {
    const errorMsg = e instanceof Error ? e.message : 'Unknown error'
    console.error('SoundCloud puppeteer error:', errorMsg)
    return { success: false, error: `SoundCloud download failed: ${errorMsg.substring(0, 100)}` }
  }
}

export async function POST(request: NextRequest) {
  // Ensure we always return JSON, never HTML
  try {
    // Parse body with error handling
    let body: ConvertRequest
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid request body' }, { status: 400 })
    }
    
    const { url, format, quality, step } = body

    if (!url) {
      return NextResponse.json({ success: false, error: 'URL is required' }, { status: 400 })
    }

    const platform = getPlatform(url)
    
    if (platform === 'unknown') {
      return NextResponse.json({ 
        success: false, 
        error: 'Unsupported platform. Please use YouTube or SoundCloud URLs.' 
      }, { status: 400 })
    }

    if (platform === 'spotify') {
      return NextResponse.json({ 
        success: false, 
        error: 'Spotify requires authentication. Please use YouTube or SoundCloud.' 
      }, { status: 400 })
    }

    await ensureDownloadsDir()

    // Get track info
    let trackInfo: TrackInfo
    
    if (platform === 'youtube') {
      const videoId = extractVideoId(url)
      if (!videoId) {
        return NextResponse.json({ 
          success: false, 
          error: 'Invalid YouTube URL. Could not extract video ID.' 
        }, { status: 400 })
      }
      trackInfo = await getYouTubeInfo(videoId)
    } else {
      trackInfo = await getSoundCloudInfo(url)
    }

    if (step === 'info') {
      return NextResponse.json({
        success: true,
        jobId: randomUUID(),
        trackInfo,
      })
    }

    if (step === 'convert') {
      const newJobId = randomUUID()
      const outputPath = path.join(DOWNLOADS_DIR, `${newJobId}.${format}`)
      const sanitizedTitle = sanitizeFilename(trackInfo.title || 'audio')
      const filename = `${sanitizedTitle}.${format}`

      // Try yt-dlp first
      let result = await downloadWithYtDlp(url, format, quality || '320', outputPath, platform)
      
      // If yt-dlp fails for SoundCloud, try puppeteer
      if (!result.success && platform === 'soundcloud') {
        console.log('yt-dlp failed, trying puppeteer for SoundCloud...')
        result = await downloadSoundCloudPuppeteer(url, outputPath)
      }
      
      if (result.success) {
        return NextResponse.json({
          success: true,
          downloadUrl: `/api/download?file=${newJobId}.${format}&name=${encodeURIComponent(filename)}`,
          filename,
          trackInfo,
        })
      }

      // Download failed
      return NextResponse.json({ 
        success: false, 
        error: result.error || 'Download failed. Please try a different track.' 
      }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: 'Invalid step' }, { status: 400 })

  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json({ 
      success: false, 
      error: 'An unexpected error occurred' 
    }, { status: 500 })
  }
}

'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Music, 
  Download, 
  Loader2, 
  Youtube, 
  Cloud, 
  Disc3,
  FileAudio,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Volume2,
  Headphones,
  Github,
  Code2,
  ExternalLink
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

type Platform = 'youtube' | 'soundcloud' | 'spotify' | 'unknown'
type ConversionStatus = 'idle' | 'fetching' | 'converting' | 'ready' | 'error'

interface TrackInfo {
  title: string
  artist?: string
  duration?: number
  thumbnail?: string
}

interface ConversionResult {
  success: boolean
  downloadUrl?: string
  filename?: string
  error?: string
  trackInfo?: TrackInfo
}

const platformConfig = {
  youtube: {
    name: 'YouTube',
    icon: Youtube,
    color: 'text-red-500',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30',
  },
  soundcloud: {
    name: 'SoundCloud',
    icon: Cloud,
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/30',
  },
  spotify: {
    name: 'Spotify',
    icon: Disc3,
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/30',
  },
}

const qualityOptions = [
  { value: '128', label: '128 kbps', description: 'Good quality' },
  { value: '192', label: '192 kbps', description: 'Better quality' },
  { value: '256', label: '256 kbps', description: 'High quality' },
  { value: '320', label: '320 kbps', description: 'Best MP3 quality' },
]

const formatOptions = [
  { value: 'mp3', label: 'MP3', description: 'Universal compatibility', icon: FileAudio },
  { value: 'wav', label: 'WAV', description: 'Lossless quality', icon: Volume2 },
]

function detectPlatform(url: string): Platform {
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube'
  if (url.includes('soundcloud.com')) return 'soundcloud'
  if (url.includes('spotify.com')) return 'spotify'
  return 'unknown'
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export default function Home() {
  const [url, setUrl] = useState('')
  const [platform, setPlatform] = useState<Platform>('unknown')
  const [format, setFormat] = useState('mp3')
  const [quality, setQuality] = useState('320')
  const [status, setStatus] = useState<ConversionStatus>('idle')
  const [progress, setProgress] = useState(0)
  const [progressText, setProgressText] = useState('')
  const [result, setResult] = useState<ConversionResult | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const detected = detectPlatform(url)
    setPlatform(detected)
    if (detected === 'unknown' && url.length > 0) {
      setError('Please enter a valid YouTube or SoundCloud URL')
    } else if (detected === 'spotify') {
      setError('Spotify requires authentication. Please use YouTube or SoundCloud.')
    } else {
      setError('')
    }
    // Reset result when URL changes
    setResult(null)
    setStatus('idle')
  }, [url])

  const handleConvert = async () => {
    if (!url || platform === 'unknown') return

    setStatus('fetching')
    setProgress(10)
    setProgressText('Fetching track information...')
    setResult(null)
    setError('')

    try {
      // Step 1: Fetch track info
      setProgress(20)
      setProgressText('Analyzing audio stream...')

      const infoResponse = await fetch('/api/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, format, quality, step: 'info' }),
      })

      // Check content type before parsing
      const contentType = infoResponse.headers.get('content-type') || ''
      if (!contentType.includes('application/json')) {
        throw new Error('Server returned invalid response. Please refresh and try again.')
      }

      const infoData = await infoResponse.json()

      if (!infoData.success) {
        throw new Error(infoData.error || 'Failed to fetch track info')
      }

      setProgress(40)
      setProgressText('Downloading audio stream...')
      setStatus('converting')

      // Step 2: Convert
      const convertResponse = await fetch('/api/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          url, 
          format, 
          quality, 
          step: 'convert',
          jobId: infoData.jobId 
        }),
      })

      // Check content type before parsing
      const convertContentType = convertResponse.headers.get('content-type') || ''
      if (!convertContentType.includes('application/json')) {
        throw new Error('Server returned invalid response. Please refresh and try again.')
      }

      const convertData = await convertResponse.json()

      if (!convertData.success) {
        throw new Error(convertData.error || 'Conversion failed')
      }

      setProgress(100)
      setProgressText('Complete!')
      setStatus('ready')
      setResult({
        success: true,
        downloadUrl: convertData.downloadUrl,
        filename: convertData.filename,
        trackInfo: convertData.trackInfo,
      })

    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
      setProgress(0)
    }
  }

  const handleDownload = () => {
    if (result?.downloadUrl) {
      const link = document.createElement('a')
      link.href = result.downloadUrl
      link.download = result.filename || 'audio.mp3'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const resetConverter = () => {
    setUrl('')
    setPlatform('unknown')
    setStatus('idle')
    setProgress(0)
    setProgressText('')
    setResult(null)
    setError('')
  }

  const PlatformIcon = platform !== 'unknown' ? platformConfig[platform].icon : Music
  const platformStyle = platform !== 'unknown' ? platformConfig[platform] : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex flex-col">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-to-bl from-primary/5 via-transparent to-transparent rounded-full blur-3xl" />
        <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-to-tr from-primary/5 via-transparent to-transparent rounded-full blur-3xl" />
      </div>

      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-2xl"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div 
              className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 mb-4"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <Headphones className="w-8 h-8 text-primary" />
            </motion.div>
            <motion.h1 
              className="text-3xl sm:text-4xl font-bold tracking-tight mb-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              Audio Converter
            </motion.h1>
            <motion.p 
              className="text-muted-foreground text-sm sm:text-base"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              Convert YouTube or SoundCloud to high-quality MP3 or WAV
            </motion.p>
          </div>

          {/* Main Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-2 shadow-xl bg-card/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">Convert Audio</CardTitle>
                    <CardDescription>Paste a link to get started</CardDescription>
                  </div>
                  <AnimatePresence mode="wait">
                    {platform !== 'unknown' && (
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                      >
                        <Badge 
                          variant="outline" 
                          className={cn(
                            'px-3 py-1 text-xs font-medium',
                            platformStyle?.bgColor,
                            platformStyle?.borderColor,
                            platformStyle?.color
                          )}
                        >
                          <PlatformIcon className="w-3 h-3 mr-1" />
                          {platformStyle?.name}
                        </Badge>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* URL Input */}
                <div className="relative">
                  <Input
                    type="url"
                    placeholder="https://youtube.com/watch?v=... or soundcloud.com/..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className={cn(
                      "h-12 pl-10 text-sm sm:text-base pr-4 transition-all",
                      platform !== 'unknown' && "border-primary/50 focus:border-primary",
                      error && "border-destructive"
                    )}
                    disabled={status === 'fetching' || status === 'converting'}
                  />
                  <Music className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                </div>

                {/* Error Message */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center gap-2 text-destructive text-sm"
                    >
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Options Grid */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Format Selector */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Format</label>
                    <Select value={format} onValueChange={setFormat} disabled={status === 'fetching' || status === 'converting'}>
                      <SelectTrigger className="h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {formatOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            <div className="flex items-center gap-2">
                              <opt.icon className="w-4 h-4 text-muted-foreground" />
                              <div>
                                <div className="font-medium">{opt.label}</div>
                                <div className="text-xs text-muted-foreground">{opt.description}</div>
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Quality Selector */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Quality</label>
                    <Select 
                      value={quality} 
                      onValueChange={setQuality} 
                      disabled={status === 'fetching' || status === 'converting' || format === 'wav'}
                    >
                      <SelectTrigger className="h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {qualityOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            <div>
                              <div className="font-medium">{opt.label}</div>
                              <div className="text-xs text-muted-foreground">{opt.description}</div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* WAV Quality Info */}
                {format === 'wav' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>WAV format uses lossless quality (no bitrate selection needed)</span>
                  </motion.div>
                )}

                {/* Progress Section */}
                <AnimatePresence>
                  {(status === 'fetching' || status === 'converting') && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-3"
                    >
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{progressText}</span>
                        <span className="font-medium">{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Result Section */}
                <AnimatePresence>
                  {status === 'ready' && result && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                        <CheckCircle2 className="w-5 h-5" />
                        <span className="font-medium">Conversion complete!</span>
                      </div>

                      {result.trackInfo && (
                        <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                          {result.trackInfo.thumbnail && (
                            <img 
                              src={result.trackInfo.thumbnail} 
                              alt="Cover" 
                              className="w-12 h-12 rounded object-cover"
                            />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="font-medium truncate">{result.trackInfo.title}</div>
                            {result.trackInfo.artist && (
                              <div className="text-sm text-muted-foreground truncate">
                                {result.trackInfo.artist}
                              </div>
                            )}
                            {result.trackInfo.duration && (
                              <div className="text-xs text-muted-foreground">
                                {formatDuration(result.trackInfo.duration)}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button 
                          onClick={handleDownload}
                          className="flex-1 h-11"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Download {format.toUpperCase()}
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={resetConverter}
                          className="h-11"
                        >
                          Convert Another
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Error Result */}
                <AnimatePresence>
                  {status === 'error' && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-2 text-destructive">
                        <AlertCircle className="w-5 h-5" />
                        <span className="font-medium">Conversion failed</span>
                      </div>
                      <Button 
                        variant="outline" 
                        onClick={resetConverter}
                        className="w-full h-11"
                      >
                        Try Again
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Convert Button */}
                <AnimatePresence>
                  {status === 'idle' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <Button
                        onClick={handleConvert}
                        disabled={!url || platform === 'unknown' || platform === 'spotify' || error}
                        className="w-full h-12 text-base font-medium"
                        size="lg"
                      >
                        Convert to {format.toUpperCase()}
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>

          {/* Platform Hints */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-6 flex flex-wrap justify-center gap-4 text-xs text-muted-foreground"
          >
            {Object.entries(platformConfig).map(([key, config]) => (
              <div key={key} className="flex items-center gap-1.5">
                <config.icon className={cn('w-3.5 h-3.5', config.color)} />
                <span>{config.name}</span>
              </div>
            ))}
          </motion.div>

          {/* Footer Info */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-8 text-center text-xs text-muted-foreground space-y-3"
          >
            <p>Extracts highest quality audio with metadata preservation</p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  setUrl('https://youtu.be/dQw4w9WgXcQ')
                }}
                className="text-xs"
              >
                <Youtube className="w-3 h-3 mr-1 text-red-500" />
                YouTube Demo
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  setUrl('https://soundcloud.com/postmalone/better-now')
                }}
                className="text-xs"
              >
                <Cloud className="w-3 h-3 mr-1 text-orange-500" />
                SoundCloud Demo
              </Button>
            </div>
            <p className="text-amber-600 dark:text-amber-500">
              ⚠️ Some videos/tracks may be blocked by the platform. Try different ones if needed.
            </p>
            
            {/* Local Setup CTA */}
            <div className="mt-4 p-4 bg-muted/50 rounded-lg border">
              <p className="font-medium text-foreground mb-2">🚀 Want full access?</p>
              <p className="text-muted-foreground mb-3">
                Run locally for unrestricted YouTube & SoundCloud downloads!
              </p>
              <Button 
                variant="default" 
                size="sm"
                onClick={() => {
                  const link = document.createElement('a')
                  link.href = '/api/download-source'
                  document.body.appendChild(link)
                  link.click()
                  document.body.removeChild(link)
                }}
                className="text-xs gap-2"
              >
                <Download className="w-3 h-3" />
                Download Source Code
              </Button>
            </div>
          </motion.div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-muted-foreground border-t bg-background/80 backdrop-blur-sm">
        <p>For personal use only. Respect copyright and platform terms of service.</p>
      </footer>
    </div>
  )
}

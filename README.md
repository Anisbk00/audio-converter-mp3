# Audio Converter

A modern web application to convert YouTube and SoundCloud audio to high-quality MP3 or WAV format.

![Audio Converter](https://img.shields.io/badge/Next.js-16-black?style=flat&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat&logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green?style=flat)

## ✨ Features

- 🎵 **YouTube Support** - Convert videos to MP3/WAV
- 🎧 **SoundCloud Support** - Extract audio from tracks
- 📀 **High Quality** - Up to 320kbps MP3 or lossless WAV
- 🎨 **Modern UI** - Beautiful, responsive interface
- ⚡ **Fast** - Built on Next.js 16 with Turbopack
- 🔒 **Privacy First** - No data collection, runs entirely on your machine

## 🚀 Quick Start (Recommended)

> **💡 Pro Tip:** Running locally gives you the best experience! Cloud servers may be blocked by YouTube/SoundCloud, but your local machine works flawlessly.

### One-Line Install (Linux/macOS)

```bash
# Clone, install dependencies, and run
git clone <your-repo-url> && cd audio-converter && bun install && bun run dev
```

Then open http://localhost:3000

### Prerequisites

| Tool | Required | Purpose |
|------|----------|---------|
| **Node.js** v18+ | ✅ Yes | JavaScript runtime |
| **bun** | ✅ Yes | Package manager & runtime |
| **yt-dlp** | ✅ Yes | Audio extraction |
| **deno** | ⚠️ Optional | YouTube JavaScript challenges |
| **ffmpeg** | ⚠️ Usually pre-installed | Audio conversion |

### Step-by-Step Installation

#### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd audio-converter
```

#### 2. Install Dependencies

```bash
bun install
```

#### 3. Install yt-dlp

```bash
# macOS (Homebrew)
brew install yt-dlp

# Linux (pip)
pip install yt-dlp

# Linux (apt)
sudo apt install yt-dlp

# Windows (winget)
winget install yt-dlp
```

#### 4. Install deno (Recommended for YouTube)

```bash
# macOS/Linux
curl -fsSL https://deno.land/install.sh | sh

# Add to your shell config (~/.bashrc, ~/.zshrc, etc.)
export PATH="$HOME/.deno/bin:$PATH"

# Windows (PowerShell)
irm https://deno.land/install.ps1 | iex
```

#### 5. Install ffmpeg (if not installed)

```bash
# macOS
brew install ffmpeg

# Ubuntu/Debian
sudo apt install ffmpeg

# Windows
winget install ffmpeg
```

#### 6. Run the App

```bash
bun run dev
```

Open **http://localhost:3000** in your browser.

## 📖 Usage

1. **Paste a URL** - YouTube or SoundCloud link
2. **Select Format** - MP3 (universal) or WAV (lossless)
3. **Choose Quality** - 128 to 320 kbps
4. **Convert & Download** - Get your audio file

### Supported URLs

| Platform | URL Format | Example |
|----------|------------|---------|
| YouTube | `youtube.com/watch?v=...` | `https://youtube.com/watch?v=dQw4w9WgXcQ` |
| YouTube | `youtu.be/...` | `https://youtu.be/dQw4w9WgXcQ` |
| SoundCloud | `soundcloud.com/artist/track` | `https://soundcloud.com/postmalone/better-now` |

## ☁️ Cloud vs Local Comparison

| Feature | Cloud Demo | Local Installation |
|---------|------------|-------------------|
| YouTube Videos | ⚠️ Some blocked | ✅ Full access |
| SoundCloud Tracks | ⚠️ Rate limited | ✅ Full access |
| Download Speed | ⚠️ Limited | ✅ Full bandwidth |
| Private Videos | ❌ No | ✅ With your cookies |
| Age-restricted | ❌ No | ✅ Yes |
| Rate Limits | ⚠️ Yes | ✅ No limits |

## 🛠️ Project Structure

```
audio-converter/
├── src/
│   ├── app/
│   │   ├── page.tsx          # Main UI component
│   │   ├── layout.tsx        # Root layout
│   │   └── api/
│   │       ├── convert/      # Conversion API
│   │       └── download/     # File download API
│   └── components/ui/        # shadcn/ui components
├── downloads/                 # Temporary file storage
├── prisma/                   # Database schema
└── package.json
```

## 📡 API Endpoints

### POST /api/convert

Convert audio from a URL.

**Request body:**
```json
{
  "url": "https://youtube.com/watch?v=...",
  "format": "mp3",
  "quality": "320",
  "step": "info" | "convert"
}
```

**Response:**
```json
{
  "success": true,
  "downloadUrl": "/api/download?file=...",
  "filename": "track-name.mp3",
  "trackInfo": {
    "title": "Track Name",
    "artist": "Artist Name",
    "thumbnail": "https://..."
  }
}
```

### GET /api/download

Download the converted file.

**Query parameters:**
- `file` - The file ID
- `name` - The filename

## 🔧 Troubleshooting

### YouTube: "Protected video" Error

**Problem:** Some videos fail with bot detection message.

**Solutions:**
1. ✅ Make sure deno is installed and in PATH
2. ✅ Update yt-dlp: `pip install -U yt-dlp`
3. ✅ Run locally (cloud IPs are often blocked)
4. ⚠️ Some videos may be region-locked

### SoundCloud: "Track not found" Error

**Problem:** 404 error when downloading.

**Solutions:**
1. Ensure the track is publicly accessible
2. Some tracks are geo-restricted
3. Run locally for best results

### ffmpeg Not Found

**Problem:** Conversion fails with ffmpeg error.

**Solution:**
```bash
# macOS
brew install ffmpeg

# Ubuntu/Debian
sudo apt install ffmpeg

# Windows
winget install ffmpeg
```

### Slow Downloads

**Solutions:**
- Run locally for full bandwidth
- Try lower quality settings
- Check your internet connection

## 🐳 Docker Deployment

```dockerfile
FROM oven/bun:1

WORKDIR /app
COPY . .

RUN bun install
RUN bun run build

EXPOSE 3000
CMD ["bun", "run", "start"]
```

```bash
docker build -t audio-converter .
docker run -p 3000:3000 audio-converter
```

## ⚖️ Legal Notice

This tool is for **personal use only**. Please respect:

- Copyright laws in your jurisdiction
- YouTube's Terms of Service
- SoundCloud's Terms of Service  
- Artists' and creators' rights

Only download content you have permission to use or that is freely available.

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| UI Components | shadcn/ui |
| Animations | Framer Motion |
| Audio Extraction | yt-dlp |
| Runtime | Bun |

## 📜 License

MIT License - See [LICENSE](LICENSE) for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

Made with ❤️ using Next.js
"# audio-converter-mp3" 

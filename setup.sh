#!/bin/bash

# Audio Converter - Quick Setup Script
# Run this after extracting the ZIP file

echo "🎵 Audio Converter Setup"
echo "========================"
echo ""

# Check for bun
if ! command -v bun &> /dev/null; then
    echo "❌ bun is not installed."
    echo "   Install with: curl -fsSL https://bun.sh/install | bash"
    exit 1
fi
echo "✅ bun found: $(bun --version)"

# Check for yt-dlp
if ! command -v yt-dlp &> /dev/null; then
    echo "⚠️  yt-dlp is not installed."
    echo "   Installing yt-dlp..."
    pip install yt-dlp 2>/dev/null || pip3 install yt-dlp 2>/dev/null || {
        echo "   Please install manually: pip install yt-dlp"
    }
else
    echo "✅ yt-dlp found: $(yt-dlp --version)"
fi

# Check for deno
if ! command -v deno &> /dev/null; then
    echo "⚠️  deno is not installed (recommended for YouTube)."
    echo "   Install with: curl -fsSL https://deno.land/install.sh | sh"
else
    echo "✅ deno found: $(deno --version | head -1)"
fi

# Check for ffmpeg
if ! command -v ffmpeg &> /dev/null; then
    echo "⚠️  ffmpeg is not installed."
    echo "   Install with: brew install ffmpeg (macOS) or apt install ffmpeg (Linux)"
else
    echo "✅ ffmpeg found"
fi

echo ""
echo "📦 Installing dependencies..."
bun install

echo ""
echo "📝 Setting up environment..."
if [ ! -f .env ]; then
    printf '%s\n' 'DATABASE_URL="file:./db/local.db"' > .env
    echo "✅ Created local .env file"
else
    echo "✅ .env file already exists"
fi

echo ""
echo "🚀 Setup complete!"
echo ""
echo "To start the app, run:"
echo "  bun run dev"
echo ""
echo "Then open http://localhost:3000 in your browser."

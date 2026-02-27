import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Audio Converter - YouTube & SoundCloud to MP3/WAV",
  description: "Convert YouTube and SoundCloud videos to high-quality MP3 or WAV audio files. Fast, free, and easy to use.",
  keywords: ["audio converter", "YouTube to MP3", "SoundCloud downloader", "WAV converter", "music download"],
  authors: [{ name: "Audio Converter" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "Audio Converter - YouTube & SoundCloud to MP3/WAV",
    description: "Convert YouTube and SoundCloud videos to high-quality MP3 or WAV audio files.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}

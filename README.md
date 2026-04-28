# 📖 Manga to Kindle

A desktop app that downloads manga from the web and converts it to Kindle-compatible formats.

No configuration needed — just paste the chapter URL and hit download.

## Features

- **Auto-detection** — paste any manga reader URL and the app figures out the rest
- **Kindle-optimized images** — resized, converted to grayscale, and contrast-adjusted for e-ink screens
- **Multiple output formats** — EPUB, PDF, and CBZ
- **Device profiles** — presets for Paperwhite, Basic, Oasis, and Scribe
- **Simple UI** — paste, choose format, download. That's it.

## Installation

### Download

Head to [Releases](../../releases) and grab the latest `.exe` installer.

### From source

Requires [Node.js](https://nodejs.org/) v18+.

```bash
git clone https://github.com/YOUR_USERNAME/manga-to-kindle.git
cd manga-to-kindle
npm install
npx electron .
```

## CLI Usage

You can also use it from the terminal without the GUI:

```bash
# EPUB for Paperwhite (default)
node src/index.js "CHAPTER_URL"

# PDF for Kindle Scribe
node src/index.js "CHAPTER_URL" --format pdf --device scribe

# CBZ keeping color
node src/index.js "CHAPTER_URL" --format cbz --no-grayscale

# Show all options
node src/index.js --help
```

## Output Formats

| Format | Description | Best for |
|--------|-------------|----------|
| EPUB | Native Kindle format | Send to Kindle, general use |
| PDF | E-ink optimized | Full-screen reading |
| CBZ | Comic Book Archive | Readers with KOReader |

## Kindle Profiles

| Model | Resolution |
|-------|------------|
| Paperwhite | 1072 × 1448 |
| Basic | 758 × 1024 |
| Oasis | 1264 × 1680 |
| Scribe | 1860 × 2480 |

## How It Works

1. **Scraping** — Puppeteer loads the chapter page, scrolls to trigger lazy-loaded images, and uses heuristics to identify manga pages (filters out ads, icons, and banners by size)
2. **Processing** — Sharp resizes images to the target Kindle resolution, converts to grayscale, boosts contrast for e-ink, and applies light sharpening
3. **Export** — the processed images are packaged into the chosen format (EPUB, PDF, or CBZ)

## Tech Stack

- **Electron** + **React** — desktop UI
- **Puppeteer** — web scraping
- **Sharp** — image processing
- **Archiver** — EPUB and CBZ generation
- **PDFKit** — PDF generation

## Building

```bash
npm run build
```

The installer will be generated in the `release/` folder.

## License

MIT

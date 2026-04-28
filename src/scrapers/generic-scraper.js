import puppeteer from "puppeteer";
import { BaseScraper } from "./base-scraper.js";

export class GenericScraper extends BaseScraper {
    async extractChapterInfo() {
        const browser = await puppeteer.launch({ headless: true });
        const page = await browser.newPage();

        await page.setUserAgent(
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        );
        await page.setViewport({ width: 1200, height: 800 });

        await page.goto(this.url, {
            waitUntil: "networkidle2",
            timeout: 30000,
        });


        await autoScroll(page);
        await new Promise((r) => setTimeout(r, 2000));

        const result = await page.evaluate(() => {

            const allImages = Array.from(document.querySelectorAll("img"));

            const candidates = allImages
                .map((img) => ({
                    src: img.src || img.dataset.src || img.dataset.lazySrc || "",
                    width: img.naturalWidth || img.width,
                    height: img.naturalHeight || img.height,
                    top: img.getBoundingClientRect().top + window.scrollY,
                }))
                .filter((img) => {
                    if (img.width < 300 || img.height < 400) return false;
                    if (!img.src || img.src.startsWith("data:")) return false;
                    if (img.src.match(/\.(gif|svg)$/i)) return false;
                    return true;
                })
                .sort((a, b) => a.top - b.top);


            const titleSources = [
                document.querySelector("h1")?.textContent,
                document
                    .querySelector('meta[property="og:title"]')
                    ?.getAttribute("content"),
                document.title,
            ];
            const rawTitle =
                titleSources.find((t) => t?.trim())?.trim() ?? "manga-desconocido";


            const chapterPatterns = [
                /cap[ií]tulo\s*(\d+)/i,
                /chapter\s*(\d+)/i,
                /ch\.?\s*(\d+)/i,
                /#(\d+)/,
                /ep(?:isode)?\s*(\d+)/i,
            ];
            const urlAndTitle = `${window.location.href} ${rawTitle}`;
            let chapterNum = "0";
            for (const pattern of chapterPatterns) {
                const match = urlAndTitle.match(pattern);
                if (match) {
                    chapterNum = match[1];
                    break;
                }
            }

            const mangaTitle = rawTitle
                .replace(/[-–—]\s*(cap|chapter|ch\.?|ep|#)\s*\d+.*/i, "")
                .replace(/\s+/g, " ")
                .trim();

            return {
                mangaTitle,
                chapterNumber: chapterNum,
                pages: candidates.map((img, i) => ({ index: i, url: img.src })),
            };
        });

        await browser.close();

        if (result.pages.length === 0) {
            throw new Error(
                "No se encontraron imágenes de manga en esta página.\n" +
                "Puede que el sitio use un visor especial o protección anti-scraping."
            );
        }

        return {
            title: `${result.mangaTitle} - Cap ${result.chapterNumber}`,
            mangaTitle: result.mangaTitle,
            chapterNumber: result.chapterNumber,
            pages: result.pages,
        };
    }
}

async function autoScroll(page) {
    await page.evaluate(async () => {
        await new Promise((resolve) => {
            let totalHeight = 0;
            const distance = 400;
            const timer = setInterval(() => {
                window.scrollBy(0, distance);
                totalHeight += distance;
                if (totalHeight >= document.body.scrollHeight) {
                    clearInterval(timer);
                    resolve();
                }
            }, 100);
        });
    });
}
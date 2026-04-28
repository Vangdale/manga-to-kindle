import { GenericScraper } from "./generic-scraper.js";

// Para añadir soporte específico para un sitio:
// 1. Crea un archivo nuevo en scrapers/
// 2. Añádelo al array con sus dominios
const scraperRegistry = [
    // {
    //   domains: ["ejemplo.com"],
    //   name: "Ejemplo Manga",
    //   create: (url) => new EjemploScraper(url),
    // },
];

export function getScraperForUrl(url) {
    const hostname = new URL(url).hostname.replace(/^www\./, "");

    for (const entry of scraperRegistry) {
        const match = entry.domains.some(
            (d) => hostname === d || hostname.endsWith(`.${d}`)
        );
        if (match) {
            return { scraper: entry.create(url), siteName: entry.name };
        }
    }

    return {
        scraper: new GenericScraper(url),
        siteName: `Genérico (${hostname})`,
    };
}
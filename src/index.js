import { getScraperForUrl } from "./scrapers/registry.js";
import { processChapter, KINDLE_PROFILES } from "./processor/image-processor.js";
import { exportChapter, getAvailableFormats } from "./exporters/index.js";

function printHelp() {
    console.log("📖 Manga to Kindle\n");
    console.log("Uso: node src/index.js <URL> [opciones]\n");
    console.log("Opciones:");
    console.log("  --device <modelo>    Kindle destino (por defecto: paperwhite)");
    console.log("  --format <formato>   Formato de salida (por defecto: epub)");
    console.log("  --no-grayscale       Mantener color\n");
    console.log("Dispositivos:");
    for (const [name, size] of Object.entries(KINDLE_PROFILES)) {
        console.log(`  ${name.padEnd(12)} ${size.width}x${size.height}`);
    }
    console.log("\nFormatos:");
    for (const fmt of getAvailableFormats()) {
        console.log(`  ${fmt.key.padEnd(8)} ${fmt.name}`);
    }
}

function parseArgs(args) {
    const positional = [];
    const options = { device: "paperwhite", format: "epub", grayscale: true };

    for (let i = 0; i < args.length; i++) {
        if (args[i] === "--device" && args[i + 1]) {
            options.device = args[++i];
        } else if (args[i] === "--format" && args[i + 1]) {
            options.format = args[++i];
        } else if (args[i] === "--no-grayscale") {
            options.grayscale = false;
        } else if (args[i] === "--help" || args[i] === "-h") {
            printHelp();
            process.exit(0);
        } else {
            positional.push(args[i]);
        }
    }

    return { url: positional[0], ...options };
}

async function main() {
    const config = parseArgs(process.argv.slice(2));

    if (!config.url) {
        printHelp();
        process.exit(1);
    }

    // 1. Detectar scraper
    const { scraper, siteName } = getScraperForUrl(config.url);
    console.log(`🌐 Sitio: ${siteName}`);
    console.log(`📱 Kindle: ${config.device}`);
    console.log(`📦 Formato: ${config.format}\n`);

    // 2. Extraer info
    console.log("🔍 Analizando página...");
    const chapterInfo = await scraper.extractChapterInfo();
    console.log(`📖 ${chapterInfo.mangaTitle}`);
    console.log(
        `📄 Capítulo ${chapterInfo.chapterNumber} — ${chapterInfo.pages.length} páginas\n`
    );

    // 3. Descargar
    console.log("⬇️  Descargando...");
    const chapter = await scraper.downloadPages(chapterInfo, (current, total) => {
        const pct = Math.floor((current / total) * 100);
        const bar = "█".repeat(Math.floor(pct / 5)).padEnd(20, "░");
        process.stdout.write(`\r  ${bar} ${current}/${total}`);
    });
    console.log();

    // 4. Procesar imágenes
    console.log("🖼️  Optimizando para Kindle...");
    const processed = await processChapter(
        chapter,
        {
            device: config.device,
            grayscale: config.grayscale,
            contrast: 1.2,
        },
        (current, total) => {
            const pct = Math.floor((current / total) * 100);
            const bar = "█".repeat(Math.floor(pct / 5)).padEnd(20, "░");
            process.stdout.write(`\r  ${bar} ${current}/${total}`);
        }
    );
    console.log();

    // 5. Exportar
    console.log("📦 Generando archivo...");
    const result = await exportChapter(
        processed,
        "output",
        config.format,
        config.device
    );

    console.log(`\n✅ ¡Listo! → ${result.path}`);
    console.log(`   Formato: ${result.format}`);
}

main().catch((err) => {
    console.error(`\n❌ Error: ${err.message}`);
    process.exit(1);
});
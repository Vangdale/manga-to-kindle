import { shell } from "electron";
import { resolve } from "node:path";
import { getScraperForUrl } from "../scrapers/registry.js";
import {
    processChapter,
    KINDLE_PROFILES,
} from "../processor/image-processor.js";
import { exportChapter, getAvailableFormats } from "../exporters/index.js";

export function registerIpcHandlers(ipcMain) {
    ipcMain.handle("get-profiles", () => ({
        devices: Object.entries(KINDLE_PROFILES).map(([key, size]) => ({
            key,
            label: `${key.charAt(0).toUpperCase() + key.slice(1)} (${size.width}x${size.height})`,
        })),
        formats: getAvailableFormats(),
    }));

    ipcMain.handle("start-download", async (event, config) => {
        const send = (data) => event.sender.send("download-progress", data);

        try {
            send({ step: "detecting", message: "Detectando sitio..." });
            const { scraper, siteName } = getScraperForUrl(config.url);
            send({ step: "detecting", message: `Sitio: ${siteName}` });

            send({ step: "extracting", message: "Analizando página..." });
            const chapterInfo = await scraper.extractChapterInfo();
            send({
                step: "extracting",
                message: `${chapterInfo.mangaTitle} — Cap ${chapterInfo.chapterNumber}`,
                totalPages: chapterInfo.pages.length,
            });

            send({ step: "downloading", message: "Descargando...", progress: 0 });
            const chapter = await scraper.downloadPages(
                chapterInfo,
                (current, total) => {
                    send({
                        step: "downloading",
                        message: `Página ${current} de ${total}`,
                        progress: current / total,
                    });
                }
            );

            send({ step: "processing", message: "Optimizando...", progress: 0 });
            const processed = await processChapter(
                chapter,
                {
                    device: config.device || "paperwhite",
                    grayscale: config.grayscale ?? true,
                    contrast: 1.2,
                },
                (current, total) => {
                    send({
                        step: "processing",
                        message: `Procesando ${current}/${total}`,
                        progress: current / total,
                    });
                }
            );

            send({ step: "exporting", message: "Generando archivo..." });
            const result = await exportChapter(
                processed,
                "output",
                config.format || "epub",
                config.device || "paperwhite"
            );

            const fullPath = resolve(result.path);

            send({
                step: "done",
                message: "¡Listo!",
                result: {
                    path: fullPath,
                    filename: result.filename,
                    format: result.format,
                    manga: chapterInfo.mangaTitle,
                    chapter: chapterInfo.chapterNumber,
                    pages: chapterInfo.pages.length,
                },
            });

            return { success: true };
        } catch (err) {
            send({ step: "error", message: err.message });
            return { success: false, error: err.message };
        }
    });

    ipcMain.handle("open-output", async (_event, filePath) => {
        shell.showItemInFolder(filePath);
    });
}
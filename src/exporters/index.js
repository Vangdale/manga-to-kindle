import { exportCBZ } from "./cbz-exporter.js";
import { exportEPUB } from "./epub-exporter.js";
import { exportPDF } from "./pdf-exporter.js";
import { KINDLE_PROFILES } from "../processor/image-processor.js";

const FORMATS = {
    cbz: {
        name: "CBZ (Comic Book Archive)",
        extension: ".cbz",
        export: (chapter, path) => exportCBZ(chapter, path),
    },
    epub: {
        name: "EPUB (Kindle nativo)",
        extension: ".epub",
        export: (chapter, path) => exportEPUB(chapter, path),
    },
    pdf: {
        name: "PDF (e-ink optimizado)",
        extension: ".pdf",
        export: (chapter, path, device) =>
            exportPDF(chapter, path, KINDLE_PROFILES[device]),
    },
};

export function getAvailableFormats() {
    return Object.entries(FORMATS).map(([key, val]) => ({
        key,
        name: val.name,
    }));
}

export async function exportChapter(chapter, outputDir, format, device) {
    const fmt = FORMATS[format];
    if (!fmt) {
        throw new Error(
            `Formato "${format}" no soportado. Usa: ${Object.keys(FORMATS).join(", ")}`
        );
    }

    const safeName = chapter.mangaTitle.replace(/[^a-zA-Z0-9\-_ ]/g, "");
    const filename = `${safeName}-ch${chapter.chapterNumber}${fmt.extension}`;
    const outputPath = `${outputDir}/${filename}`;

    await fmt.export(chapter, outputPath, device);
    return { path: outputPath, filename, format: fmt.name };
}

export { FORMATS };
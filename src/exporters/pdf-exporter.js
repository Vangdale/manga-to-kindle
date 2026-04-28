import { mkdir } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { dirname } from "node:path";
import PDFDocument from "pdfkit";
import sharp from "sharp";

/**
 * Genera un PDF con una imagen por página,
 * ajustada exactamente al tamaño de la pantalla Kindle.
 */
export async function exportPDF(chapter, outputPath, deviceSize) {
    await mkdir(dirname(outputPath), { recursive: true });

    const { width, height } = deviceSize || { width: 1072, height: 1448 };

    return new Promise(async (resolve, reject) => {
        const doc = new PDFDocument({
            autoFirstPage: false,
            margin: 0,
        });

        const output = createWriteStream(outputPath);
        output.on("finish", () => resolve(outputPath));
        output.on("error", reject);

        doc.pipe(output);

        for (const page of chapter.pages) {
            if (!page.buffer) continue;

            // Obtener dimensiones reales de la imagen
            const metadata = await sharp(page.buffer).metadata();
            const imgWidth = metadata.width || width;
            const imgHeight = metadata.height || height;

            // Crear página con el tamaño de la imagen
            // pero sin exceder el tamaño del Kindle
            const scale = Math.min(width / imgWidth, height / imgHeight, 1);
            const pageWidth = imgWidth * scale;
            const pageHeight = imgHeight * scale;

            doc.addPage({ size: [pageWidth, pageHeight], margin: 0 });
            doc.image(page.buffer, 0, 0, {
                width: pageWidth,
                height: pageHeight,
            });
        }

        doc.end();
    });
}
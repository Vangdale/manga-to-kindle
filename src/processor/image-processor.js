import sharp from "sharp";

// Resoluciones de pantalla de cada Kindle
const KINDLE_PROFILES = {
    paperwhite: { width: 1072, height: 1448 },
    basic: { width: 758, height: 1024 },
    oasis: { width: 1264, height: 1680 },
    scribe: { width: 1860, height: 2480 },
};

/**
 * Procesa una imagen para que se vea bien en Kindle.
 *
 * @param {Buffer} imageBuffer - Imagen original
 * @param {object} options
 * @param {string} options.device - Modelo de Kindle
 * @param {boolean} options.grayscale - Convertir a blanco y negro
 * @param {number} options.contrast - Ajuste de contraste (1.0 = sin cambio)
 * @param {number} options.quality - Calidad JPEG (1-100)
 * @returns {Promise<Buffer>}
 */
export async function processImage(imageBuffer, options = {}) {
    const {
        device = "paperwhite",
        grayscale = true,
        contrast = 1.2,
        quality = 85,
    } = options;

    const profile = KINDLE_PROFILES[device] || KINDLE_PROFILES.paperwhite;

    let image = sharp(imageBuffer);

    // 1. Redimensionar para que quepa en la pantalla
    //    "inside" = mantiene proporción, nunca recorta
    image = image.resize(profile.width, profile.height, {
        fit: "inside",
        withoutEnlargement: true,
    });

    // 2. Escala de grises (las Kindle no tienen color)
    if (grayscale) {
        image = image.grayscale();
    }

    // 3. Ajustar contraste y brillo para pantalla e-ink
    //    El manga suele tener grises muy suaves que en e-ink
    //    se pierden, así que subimos un poco el contraste
    if (contrast !== 1.0) {
        image = image.linear(contrast, -(128 * contrast - 128));
    }

    // 4. Afilar ligeramente (el texto se lee mejor)
    image = image.sharpen({ sigma: 0.5 });

    // 5. Exportar como JPEG optimizado
    return image.jpeg({ quality, mozjpeg: true }).toBuffer();
}

/**
 * Procesa todas las páginas de un capítulo.
 */
export async function processChapter(chapter, options = {}, onProgress) {
    const processedPages = [];

    for (let i = 0; i < chapter.pages.length; i++) {
        const page = chapter.pages[i];

        if (!page.buffer) {
            processedPages.push(page);
            continue;
        }

        const processed = await processImage(page.buffer, options);
        processedPages.push({ ...page, buffer: processed });

        onProgress?.(i + 1, chapter.pages.length);
    }

    return { ...chapter, pages: processedPages };
}

export { KINDLE_PROFILES };
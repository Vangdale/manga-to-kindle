export class BaseScraper {
    constructor(url) {
        this.url = url;
    }


    async downloadPages(chapter, onProgress) {
        const pages = [];

        for (let i = 0; i < chapter.pages.length; i++) {
            const page = chapter.pages[i];

            const response = await fetch(page.url, {
                headers: {
                    Referer: new URL(this.url).origin,
                    "User-Agent":
                        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                },
            });

            if (!response.ok) {
                throw new Error(`Error en página ${page.index + 1}: HTTP ${response.status}`);
            }

            const buffer = Buffer.from(await response.arrayBuffer());
            pages.push({...page, buffer});

            onProgress?.(i + 1, chapter.pages.length);

            await new Promise(resolve => setTimeout(resolve, 1000));
        }


        return {...chapter, pages};
    }

}
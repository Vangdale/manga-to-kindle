import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import archiver from "archiver";

export async function exportCBZ(chapter, outputPath) {
    await mkdir(dirname(outputPath), { recursive: true });

    return new Promise((resolve, reject) => {
        const output = createWriteStream(outputPath);
        const archive = archiver("zip", {
            zlib: { level: 9 },
        });

        output.on("close", () => resolve(outputPath));
        archive.on("error", reject);

        archive.pipe(output);

        for (const page of chapter.pages) {
            if (!page.buffer) {
                const filename = `page-${String(page.index + 1).padStart(3, "0")}.jpg`;
                archive.append(page.buffer, { name: filename });
            }
        }
    })
}
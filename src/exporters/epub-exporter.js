import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import archiver from "archiver";

export async function exportEPUB(chapter, outputPath) {
    await mkdir(dirname(outputPath), { recursive: true });

    return new Promise((resolve, reject) => {
        const output = createWriteStream(outputPath);
        const archive = archiver("zip", { zlib: { level: 9 } });

        output.on("close", () => resolve(outputPath));
        archive.on("error", reject);
        archive.pipe(output);

        // 1. mimetype (sin comprimir, DEBE ser el primer archivo)
        archive.append("application/epub+zip", {
            name: "mimetype",
            store: true, // sin comprimir
        });

        // 2. META-INF/container.xml
        archive.append(
            `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`,
            { name: "META-INF/container.xml" }
        );

        // 3. Añadir las imágenes
        const pages = chapter.pages.filter((p) => p.buffer);
        for (const page of pages) {
            const filename = `page-${String(page.index + 1).padStart(3, "0")}.jpg`;
            archive.append(page.buffer, { name: `OEBPS/images/${filename}` });
        }

        // 4. Generar los XHTML de cada página
        for (const page of pages) {
            const imgFile = `page-${String(page.index + 1).padStart(3, "0")}.jpg`;
            const xhtml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head><title>Página ${page.index + 1}</title>
<style>body{margin:0;padding:0;text-align:center;background:#000}img{max-width:100%;max-height:100vh;object-fit:contain}</style>
</head>
<body><img src="images/${imgFile}" alt="Página ${page.index + 1}"/></body>
</html>`;
            archive.append(xhtml, {
                name: `OEBPS/page-${String(page.index + 1).padStart(3, "0")}.xhtml`,
            });
        }

        // 5. content.opf (manifiesto del EPUB)
        const manifestItems = pages
            .map((p) => {
                const n = String(p.index + 1).padStart(3, "0");
                return `    <item id="page${n}" href="page-${n}.xhtml" media-type="application/xhtml+xml"/>
    <item id="img${n}" href="images/page-${n}.jpg" media-type="image/jpeg"/>`;
            })
            .join("\n");

        const spineItems = pages
            .map((p) => {
                const n = String(p.index + 1).padStart(3, "0");
                return `    <itemref idref="page${n}"/>`;
            })
            .join("\n");

        const opf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="uid">${Date.now()}</dc:identifier>
    <dc:title>${escapeXml(chapter.title)}</dc:title>
    <dc:creator>${escapeXml(chapter.mangaTitle)}</dc:creator>
    <dc:language>es</dc:language>
    <meta property="dcterms:modified">${new Date().toISOString().split(".")[0]}Z</meta>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
${manifestItems}
  </manifest>
  <spine>
${spineItems}
  </spine>
</package>`;

        archive.append(opf, { name: "OEBPS/content.opf" });

        // 6. nav.xhtml (tabla de contenidos)
        const navItems = pages
            .map((p) => {
                const n = String(p.index + 1).padStart(3, "0");
                return `      <li><a href="page-${n}.xhtml">Página ${p.index + 1}</a></li>`;
            })
            .join("\n");

        const nav = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
<head><title>Índice</title></head>
<body>
  <nav epub:type="toc">
    <h1>${escapeXml(chapter.title)}</h1>
    <ol>
${navItems}
    </ol>
  </nav>
</body>
</html>`;

        archive.append(nav, { name: "OEBPS/nav.xhtml" });

        archive.finalize();
    });
}

function escapeXml(str) {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}                                                                                                                                                               
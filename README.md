# 📖 Manga to Kindle

App de escritorio para descargar manga desde la web y convertirlo a formatos compatibles con Kindle.

## Características

- Pega una URL y la app detecta las imágenes automáticamente
- Optimización de imágenes para pantallas e-ink (escala de grises, contraste, resolución)
- Múltiples formatos de salida: EPUB, PDF, CBZ
- Perfiles para distintos modelos de Kindle (Paperwhite, Basic, Oasis, Scribe)
- Interfaz sencilla: pegar, elegir formato, descargar

## Instalación

### Descargar el instalador

Ve a [Releases](../../releases) y descarga el `.exe` de la última versión.

### Desde el código fuente

Necesitas [Node.js](https://nodejs.org/) v18 o superior.

```bash
git clone https://github.com/TU_USUARIO/manga-to-kindle.git
cd manga-to-kindle
npm install
npx electron .
```

## Uso desde terminal (CLI)

También puedes usarlo sin interfaz gráfica:

```bash
# EPUB para Paperwhite (por defecto)
node src/index.js "URL_DEL_CAPITULO"

# PDF para Kindle Scribe
node src/index.js "URL_DEL_CAPITULO" --format pdf --device scribe

# CBZ manteniendo color
node src/index.js "URL_DEL_CAPITULO" --format cbz --no-grayscale

# Ver opciones
node src/index.js --help
```

## Formatos soportados

| Formato | Descripción | Mejor para |
|---------|-------------|------------|
| EPUB | Formato nativo Kindle | Send to Kindle, uso general |
| PDF | Optimizado para e-ink | Lectura a pantalla completa |
| CBZ | Comic Book Archive | Lectores con KOReader |

## Dispositivos Kindle

| Modelo | Resolución |
|--------|------------|
| Paperwhite | 1072 x 1448 |
| Basic | 758 x 1024 |
| Oasis | 1264 x 1680 |
| Scribe | 1860 x 2480 |

## Tecnologías

- Electron + React (interfaz)
- Puppeteer (scraping)
- Sharp (procesamiento de imágenes)
- Archiver (generación EPUB/CBZ)
- PDFKit (generación PDF)

## Licencia

MIT
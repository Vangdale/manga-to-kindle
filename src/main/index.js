import { app, BrowserWindow, ipcMain } from "electron";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { registerIpcHandlers } from "./ipc-handlers.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 520,
        height: 700,
        resizable: false,
        title: "Manga to Kindle",
        autoHideMenuBar: true,
        webPreferences: {
            preload: join(__dirname, "preload.cjs"),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    mainWindow.setMenuBarVisibility(false);

    // Siempre carga el HTML local por ahora
    mainWindow.loadFile(join(__dirname, "../renderer/index.html"));
}

app.whenReady().then(() => {
    registerIpcHandlers(ipcMain);
    createWindow();
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
});
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("mangaAPI", {
    startDownload: (config) => ipcRenderer.invoke("start-download", config),

    onProgress: (callback) => {
        const handler = (_event, data) => callback(data);
        ipcRenderer.on("download-progress", handler);
        return () => ipcRenderer.removeListener("download-progress", handler);
    },

    openOutput: (path) => ipcRenderer.invoke("open-output", path),
    getProfiles: () => ipcRenderer.invoke("get-profiles"),
});
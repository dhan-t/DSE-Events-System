const { contextBridge, ipcRenderer } = require("electron");

// Expose the force-repaint method to the React app via contextBridge
// The React app will call window.electronAPI.forceRepaint()
contextBridge.exposeInMainWorld("electronAPI", {
  forceRepaint: () => ipcRenderer.invoke("force-repaint"),
});

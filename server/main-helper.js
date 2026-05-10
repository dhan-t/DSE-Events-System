// main-terminal.js
const { app, BrowserWindow } = require("electron");
const path = require("path");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    kiosk: true, // Forces full-screen, impossible to exit without Alt+F4
    autoHideMenuBar: true,
    webPreferences: { nodeIntegration: false, contextIsolation: true },
  });

  // Load React app and navigate directly to terminal setup screen
  // Use app.getAppPath() for more reliable path resolution in packaged apps
  const filePath = path.join(app.getAppPath(), "dist", "index.html");
  mainWindow.loadFile(filePath, { hash: "/terminal-connect.html" });
}

app.disableHardwareAcceleration();
app.whenReady().then(createWindow);

app.on("window-all-closed", function () {
  if (process.platform !== "darwin") app.quit();
});

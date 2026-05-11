// main-terminal.js
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    kiosk: true, // Forces full-screen, impossible to exit without Alt+F4
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"),
    },
  });

  // Load React app and navigate directly to terminal setup screen
  // Use app.getAppPath() for more reliable path resolution in packaged apps
  const filePath = path.join(app.getAppPath(), "dist", "index.html");
  mainWindow.loadFile(filePath, { hash: "/terminal-connect.html" });
}

// ─── BUG 3 FIX: Force repaint handler ──────────────────────────────────────
// This fixes the Alt+Tab requirement for page transitions in kiosk mode.
// When called, it triggers a window repaint by temporarily resizing.
ipcMain.handle("force-repaint", async () => {
  if (mainWindow) {
    try {
      const bounds = mainWindow.getBounds();
      // Temporarily increase height by 1 pixel to trigger repaint
      mainWindow.setSize(bounds.width, bounds.height + 1);
      // Restore original size after 50ms
      await new Promise((resolve) => setTimeout(resolve, 50));
      mainWindow.setSize(bounds.width, bounds.height);
    } catch (err) {
      console.error("Force repaint failed:", err);
    }
  }
});

app.disableHardwareAcceleration();
app.whenReady().then(createWindow);

app.on("window-all-closed", function () {
  if (process.platform !== "darwin") app.quit();
});

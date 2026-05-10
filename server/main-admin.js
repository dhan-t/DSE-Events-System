// main-admin.js
const { app, BrowserWindow } = require("electron");
const path = require("path");

// BOOT THE SERVER: Only the Master laptop does this!
require("./index.js");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    show: false,
    autoHideMenuBar: true,
    webPreferences: { nodeIntegration: false, contextIsolation: true },
  });

  setTimeout(() => {
    // Connect to itself
    mainWindow.loadURL("http://localhost:5000/admin");
    mainWindow.once("ready-to-show", () => {
      mainWindow.maximize();
      mainWindow.show();
    });
  }, 1000);
}
app.disableHardwareAcceleration();
app.whenReady().then(createWindow);

app.on("window-all-closed", function () {
  if (process.platform !== "darwin") {
    app.quit();
    process.exit(0); // Kills the Node server when closed
  }
});

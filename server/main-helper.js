const { app, BrowserWindow } = require("electron");
const path = require("path");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    kiosk: true,
    autoHideMenuBar: true,
    // THE KEY LINE:
    icon: path.join(__dirname, "build", "icon-helper.ico"),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // Load the standalone HTML file for IP input
  mainWindow.loadFile(path.join(__dirname, "terminal-connect.html"));
}

app.whenReady().then(createWindow);

app.on("window-all-closed", function () {
  if (process.platform !== "darwin") app.quit();
});

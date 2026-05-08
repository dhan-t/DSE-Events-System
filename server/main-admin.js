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
    // THE KEY LINE:
    icon: path.join(__dirname, "build", "icon-admin.ico"),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // Brief delay to allow Express server to initialize
  setTimeout(() => {
    mainWindow.loadURL("http://localhost:5000/admin");
    mainWindow.once("ready-to-show", () => {
      mainWindow.maximize();
      mainWindow.show();
    });
  }, 1000);
}

app.whenReady().then(createWindow);

app.on("window-all-closed", function () {
  if (process.platform !== "darwin") {
    app.quit();
    process.exit(0);
  }
});

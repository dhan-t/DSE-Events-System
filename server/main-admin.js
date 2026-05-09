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

// ... (your existing createWindow logic) ...

app.whenReady().then(createWindow);

// 1. When all windows are closed, tell Electron to quit.
app.on("window-all-closed", function () {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// 2. The Bulletproof Teardown: Just before the app completely dies,
// force kill the Node process so the Express server and SQLite drop their file locks.
app.on("will-quit", () => {
  console.log("Shutting down backend server...");
  process.exit(0);
});

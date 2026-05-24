// new index
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const Database = require("better-sqlite3");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const os = require("os");
const xlsx = require("xlsx");
const bcrypt = require("bcryptjs");
const { jsPDF } = require("jspdf");
const autoTable =
  require("jspdf-autotable").default || require("jspdf-autotable");
const { exec } = require("child_process");

// ─── 1. DATA ROOT ─────────────────────────────────────────────────────────────
// Everything lives in ~/Documents/DSE EVENTS SYSTEM — writable on any Windows machine,
// fully outside the .asar bundle so Electron can read/write freely.
const DATA_ROOT = path.join(os.homedir(), "Documents", "DSE EVENTS SYSTEM");
const ASSETS_ROOT = path.join(DATA_ROOT, "events");
const UPLOADS_DIR = path.join(DATA_ROOT, "uploads");
const DB_PATH = path.join(DATA_ROOT, "dsees.db");

// Create folder structure on startup if it doesn't exist yet
[DATA_ROOT, ASSETS_ROOT, UPLOADS_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// ─── 2. INITIALIZATION ────────────────────────────────────────────────────────
const app = express();
const server = http.createServer(app);
app.use(cors({ origin: "*" }));
const io = new Server(server, { cors: { origin: "*" } });
const serverStartTime = Date.now();
let activeMachines = new Map();

// ─── 3. HELPERS ───────────────────────────────────────────────────────────────
const sanitizeFileName = (value) =>
  value
    .toString()
    .trim()
    .replace(/[:*?"<>|/\\]+/g, "-")
    .replace(/\s+/g, "_")
    .toLowerCase() || "unnamed_event";

const getEventFolder = (eventName) =>
  path.join(ASSETS_ROOT, sanitizeFileName(eventName));

const getCurrentSessionFolder = (eventName) => {
  const sessionAttr = db
    .prepare("SELECT value FROM settings WHERE key = 'currentSessionPath'")
    .get();

  if (sessionAttr && sessionAttr.value) {
    return sessionAttr.value;
  }

  const eventFolder = getEventFolder(eventName);

  if (!fs.existsSync(eventFolder)) {
    return "session_1";
  }

  const folders = fs
    .readdirSync(eventFolder)
    .filter((f) => f.startsWith("session_"));

  if (folders.length === 0) {
    return "session_1";
  }

  const numbers = folders
    .map((f) => parseInt(f.replace("session_", "")))
    .filter((n) => !isNaN(n));

  return `session_${Math.max(...numbers)}`;
};

const getCurrentSessionNumber = () => {
  const currentSessionPath =
    db
      .prepare("SELECT value FROM settings WHERE key = 'currentSessionPath'")
      .get()?.value || "session_1";

  return parseInt(currentSessionPath.replace("session_", "")) || 1;
};

const ensureEventFolders = (eventName) => {
  const eventFolder = getEventFolder(eventName);
  const sessionName = getCurrentSessionFolder(eventName);
  const sessionFolder = path.join(eventFolder, sessionName);
  const photoDir = path.join(sessionFolder, "photos");
  const sigDir = path.join(sessionFolder, "signatures");

  [eventFolder, sessionFolder, photoDir, sigDir].forEach((dir) => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  });

  return { eventFolder, sessionFolder, photoDir, sigDir };
};

// ─── 4. DATABASE ──────────────────────────────────────────────────────────────
const db = new Database(DB_PATH);
db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS guests (
    clientId TEXT PRIMARY KEY,
    id TEXT,
    name TEXT,
    gender TEXT,
    phone TEXT,
    dept TEXT,
    attended INTEGER DEFAULT 0,
    sessions_attended TEXT
  );

  CREATE TABLE IF NOT EXISTS attendance_logs (
    logId INTEGER PRIMARY KEY AUTOINCREMENT,
    clientId TEXT,
    sessionNum TEXT,
    regTime TEXT,
    isAuthorizedClaim INTEGER DEFAULT 0,
    representativeName TEXT,
    photoPath TEXT,
    sigPath TEXT,
    workstation TEXT
  );

  CREATE TABLE IF NOT EXISTS machine_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    socketId TEXT,
    stationId TEXT,
    nickname TEXT,
    ip TEXT,
    action TEXT,
    eventName TEXT,
    eventStatus TEXT,
    timestamp TEXT
  );

  INSERT OR IGNORE INTO settings (key, value) VALUES ('eventStatus', 'empty');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('last_start_time', '1970-01-01 00:00:00');
`); // Add to Step 4: DATABASE (Below your existing CREATE TABLE logic)
try {
  // Safely add the isBypass column to existing databases
  db.exec("ALTER TABLE attendance_logs ADD COLUMN isBypass INTEGER DEFAULT 0;");
} catch (err) {
  // Column already exists, safe to ignore
}

// Initialize the freeze setting
db.exec(
  "INSERT OR IGNORE INTO settings (key, value) VALUES ('is_frozen', 'false');",
);

const getEventName = () =>
  db.prepare("SELECT value FROM settings WHERE key = 'eventName'").get()
    ?.value || "unnamed_event";

// ─── 5. MULTI-SHEET EXPORT ENGINE ─────────────────────────────────────────────
// ⚠️  CRITICAL: getAttendanceLogFileName is the single source of truth for the
// attendance log filename. Both saveRegisteredLogToDisk (writer) and
// rerun-old-event (reader) call this helper so the name can never drift apart.
const getAttendanceLogFileName = (eventName) =>
  `${sanitizeFileName(eventName)}_attendance_log.xlsx`;

const saveRegisteredLogToDisk = (eventName) => {
  const guests = db.prepare("SELECT * FROM guests").all();
  if (guests.length === 0) return null;

  const baseUrl = `http://localhost:5000`;
  const eventFolder = getEventFolder(eventName);
  const currentSessionNum =
    parseInt(getCurrentSessionFolder(eventName).replace("session_", "")) || 1;
  const wb = xlsx.utils.book_new();

  // SHEET 1: MASTER OVERVIEW
  const masterData = guests.map((guest) => {
    const row = {
      CLIENTID: guest.clientId,
      "EMPLOYEE ID": guest.id || "N/A",
      "Name of Client": guest.name,
      Gender: guest.gender,
      "Cellphone Number": guest.phone,
      "Department/Remarks": guest.dept,
      // Comma-separated list of session numbers the guest attended, e.g. "1,2"
      "Sessions Attended": guest.sessions_attended || "",
    };
    // Add a per-session YES/NO column for every session that has ever run
    const history = (guest.sessions_attended || "").split(",").filter(Boolean);
    for (let i = 1; i <= currentSessionNum; i++) {
      row[`SESSION_${i}`] = history.includes(i.toString()) ? "YES" : "NO";
    }
    return row;
  });
  xlsx.utils.book_append_sheet(
    wb,
    xlsx.utils.json_to_sheet(masterData),
    "Master Overview",
  );

  // SHEETS 2–N: SESSION AUDIT LOGS
  // One sheet per session, named "Session_1", "Session_2", … (capital S, underscore).
  // Always write the sheet even if empty so reruns can detect every past session.
  const allLogs = db
    .prepare(
      `SELECT l.*, g.name, g.id as empId, g.dept
       FROM attendance_logs l
       JOIN guests g ON l.clientId = g.clientId
       ORDER BY l.regTime ASC`,
    )
    .all();

  for (let i = 1; i <= currentSessionNum; i++) {
    const sessionLogs = allLogs.filter(
      (log) => log.sessionNum === i.toString(),
    );
    const sessionData = sessionLogs.map((log) => ({
      CLIENTID: log.clientId,
      "EMPLOYEE ID": log.empId || "N/A",
      "Name of Client": log.name,
      Department: log.dept,
      "Registration Time": log.regTime,
      "Authorized Claim": log.isAuthorizedClaim === 1 ? "YES" : "NO",
      "Representative Name": log.representativeName || "N/A",
      "Captured Photo": log.photoPath
        ? `${baseUrl}/assets/${log.photoPath}`
        : "N/A",
      Signature: log.sigPath ? `${baseUrl}/assets/${log.sigPath}` : "N/A",
      Workstation: log.workstation || "",
    }));
    xlsx.utils.book_append_sheet(
      wb,
      xlsx.utils.json_to_sheet(sessionData),
      `Session_${i}`,
    );
  }

  const fileName = getAttendanceLogFileName(eventName);
  const filePath = path.join(eventFolder, fileName);
  xlsx.writeFile(wb, filePath);
  console.log(`💾 Attendance log saved → ${filePath}`);

  return { filePath, fileName, wb };
};

// ─── 6. MIDDLEWARE ────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.use((req, res, next) => {
  console.log(
    `🌐 [${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`,
  );
  next();
});

// Serve the events folder so photos/signatures are reachable as /assets/...
app.use("/assets", express.static(ASSETS_ROOT));

// Multer writes temp files to the writable uploads folder
const upload = multer({ dest: UPLOADS_DIR });

// ─── 7. SOCKETS ───────────────────────────────────────────────────────────────
io.on("connection", (socket) => {
  const clientIp = socket.handshake.address.replace("::ffff:", "");

  socket.on("register_machine", (data) => {
    const stationId =
      data.stationId || `STATION-${Math.floor(Math.random() * 9000 + 1000)}`;
    const nickname = data.nickname || "";
    const eventStatus =
      db.prepare("SELECT value FROM settings WHERE key = 'eventStatus'").get()
        ?.value || "empty";
    const eventName = getEventName();
    const eventDate =
      db.prepare("SELECT value FROM settings WHERE key = 'eventDate'").get()
        ?.value || "";

    const machineInfo = {
      id: socket.id,
      stationId,
      nickname,
      ip: clientIp,
      connectedAt: new Date().toISOString(),
      status: "connected",
    };

    activeMachines.set(stationId, { ...machineInfo, status: "connected" });

    db.prepare(
      `INSERT INTO machine_history (socketId, stationId, nickname, ip, action, eventName, eventStatus, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      socket.id,
      stationId,
      nickname,
      clientIp,
      "connected",
      eventName,
      eventStatus,
      new Date().toISOString(),
    );

    io.emit("update_machines", Array.from(activeMachines.values()));

    socket.emit("status_change", {
      status: eventStatus,
      eventName,
      eventDate,
    });
  });

  socket.on("disconnect", () => {
    const eventStatus =
      db.prepare("SELECT value FROM settings WHERE key = 'eventStatus'").get()
        ?.value || "empty";
    const eventName = getEventName();

    const entry = [...activeMachines.entries()].find(
      ([, v]) => v.id === socket.id,
    );
    if (entry) {
      const [stationKey, machineInfo] = entry;
      db.prepare(
        `INSERT INTO machine_history (socketId, stationId, nickname, ip, action, eventName, eventStatus, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        socket.id,
        machineInfo.stationId,
        machineInfo.nickname,
        clientIp,
        "disconnected",
        eventName,
        eventStatus,
        new Date().toISOString(),
      );
      activeMachines.set(stationKey, {
        ...machineInfo,
        status: "disconnected",
      });
    }

    io.emit("update_machines", Array.from(activeMachines.values()));
  });
});

// ─── 8. API ROUTES ────────────────────────────────────────────────────────────
app.get("/api/admin/check-setup", (req, res) => {
  try {
    const userCount = db
      .prepare("SELECT COUNT(*) as count FROM users")
      .get().count;
    res.json({ isSetup: userCount > 0 });
  } catch (err) {
    res.status(500).json({ error: "Failed to check system setup." });
  }
});

app.get("/api/ping", (req, res) => res.json({ ok: true, dataRoot: DATA_ROOT }));

app.get("/api/guests/search", (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length === 0) return res.json([]);
  const searchStr = `%${q.toLowerCase()}%`;
  try {
    const results = db
      .prepare(
        `SELECT * FROM guests WHERE LOWER(name) LIKE ? OR (id IS NOT NULL AND id != '' AND LOWER(id) LIKE ?) LIMIT 10`,
      )
      .all(searchStr, searchStr);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: "Search failed" });
  }
});

app.get("/api/admin/registrations", (req, res) => {
  const currentSessionPath =
    db
      .prepare("SELECT value FROM settings WHERE key = 'currentSessionPath'")
      .get()?.value || "session_1";
  const currentSessionNum = currentSessionPath.replace("session_", "");

  const data = db
    .prepare(
      `
    SELECT g.*, 
           l.isAuthorizedClaim, 
           l.representativeName,
           l.isBypass, -- NEW: Pull the bypass flag for the UI badge
           (SELECT regTime FROM attendance_logs 
            WHERE clientId = g.clientId 
            ORDER BY logId ASC LIMIT 1) as originalRegTime
    FROM guests g
    LEFT JOIN attendance_logs l ON g.clientId = l.clientId AND l.sessionNum = ?
  `,
    )
    .all(currentSessionNum);

  res.json(data);
});

app.post("/api/admin/upload-masterlist", upload.single("file"), (req, res) => {
  const { eventName, eventDate } = req.body;
  try {
    db.prepare(
      "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
    ).run("currentSessionPath", "session_1");
    const { eventFolder } = ensureEventFolders(eventName);

    fs.copyFileSync(
      req.file.path,
      path.join(eventFolder, "original_masterlist.xlsx"),
    );
    fs.writeFileSync(
      path.join(eventFolder, "meta.json"),
      JSON.stringify({ eventName, eventDate }, null, 2),
    );

    const workbook = xlsx.readFile(req.file.path);
    const results = xlsx.utils.sheet_to_json(
      workbook.Sheets[workbook.SheetNames[0]],
    );

    if (results.length > 0) {
      db.prepare(
        "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
      ).run("eventName", eventName);
      db.prepare(
        "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
      ).run("eventDate", eventDate);
      db.prepare(
        "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
      ).run("eventStatus", "waiting");

      db.transaction(() => {
        db.prepare("DELETE FROM guests").run();
        db.prepare("DELETE FROM attendance_logs").run();
        const insert = db.prepare(
          `INSERT OR IGNORE INTO guests (id, clientId, name, gender, phone, dept, attended, sessions_attended) VALUES (?, ?, ?, ?, ?, ?, 0, '')`,
        );
        for (const g of results) {
          const clientId = (g["CLIENTID"] || "").toString().trim();
          if (clientId) {
            insert.run(
              (g["EMPLOYEE ID"] || "").toString().trim(),
              clientId,
              (g["Name of Client"] || "").toString().trim(),
              g["Gender"] || "",
              g["Cellphone Number"] || "",
              g["Others/Remarks"] || "",
            );
          }
        }
      })();

      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);

      io.emit("status_change", {
        status: "waiting",
        eventName,
        eventDate,
      });
      res.json({ success: true, count: results.length });
    } else {
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      res.status(400).json({ error: "The Excel file is empty" });
    }
  } catch (err) {
    console.error("❌ Excel Upload Error:", err);
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: "Failed to process Excel file" });
  }
});

// ─── ADMIN AUTH ───────────────────────────────────────────────────────────────

app.post("/api/admin/create", async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    db.prepare("INSERT INTO users (username, password) VALUES (?, ?)").run(
      req.body.username,
      hashedPassword,
    );
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: "Username already exists." });
  }
});

app.post("/api/admin/login", async (req, res) => {
  try {
    const user = db
      .prepare("SELECT * FROM users WHERE username = ?")
      .get(req.body.username);
    if (user && (await bcrypt.compare(req.body.password, user.password))) {
      res.json({ success: true, username: user.username });
    } else {
      res.status(401).json({ error: "Invalid credentials." });
    }
  } catch (err) {
    res.status(500).json({ error: "Login failed." });
  }
});

app.post("/api/admin/validate-username", (req, res) => {
  const user = db
    .prepare("SELECT id FROM users WHERE username = ?")
    .get(req.body.username);
  res.json({ exists: !!user });
});

app.post("/api/admin/reset-password", async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.newPassword, 10);
    const result = db
      .prepare("UPDATE users SET password = ? WHERE username = ?")
      .run(hashedPassword, req.body.username);
    if (result.changes > 0) res.json({ success: true });
    else res.status(404).json({ error: "User not found." });
  } catch (err) {
    res.status(500).json({ error: "Reset failed." });
  }
});

app.get("/api/admin/users", (req, res) => {
  res.json(db.prepare("SELECT id, username, created_at FROM users").all());
});

app.delete("/api/admin/remove-user", (req, res) => {
  const count = db.prepare("SELECT COUNT(*) as count FROM users").get().count;
  if (count <= 1)
    return res
      .status(400)
      .json({ error: "Cannot remove the last admin account." });
  const result = db
    .prepare("DELETE FROM users WHERE username = ?")
    .run(req.body.username);
  if (result.changes > 0) res.json({ success: true });
  else res.status(404).json({ error: "User not found" });
});

// ─── EVENT STATE ──────────────────────────────────────────────────────────────

app.get("/api/admin/current-state", (req, res) => {
  const eventName =
    db.prepare("SELECT value FROM settings WHERE key = 'eventName'").get()
      ?.value || "";
  const eventDate =
    db.prepare("SELECT value FROM settings WHERE key = 'eventDate'").get()
      ?.value || "";
  const eventStatus =
    db.prepare("SELECT value FROM settings WHERE key = 'eventStatus'").get()
      ?.value || "empty";
  res.json({
    eventName,
    eventDate,
    eventStatus,
    activeMachines: Array.from(activeMachines.values()),
  });
});

app.get("/api/admin/old-events", (req, res) => {
  try {
    if (!fs.existsSync(ASSETS_ROOT)) return res.json({ events: [] });
    const events = fs
      .readdirSync(ASSETS_ROOT)
      .filter((f) => fs.lstatSync(path.join(ASSETS_ROOT, f)).isDirectory())
      .map((folder) => {
        const folderPath = path.join(ASSETS_ROOT, folder);
        const metaPath = path.join(folderPath, "meta.json");
        const meta = fs.existsSync(metaPath)
          ? JSON.parse(fs.readFileSync(metaPath, "utf8"))
          : {};
        return {
          name: folder,
          displayName: meta.eventName || folder,
          eventDate: meta.eventDate || "Unknown",
          createdAt: fs.statSync(folderPath).birthtime,
        };
      })
      .sort((a, b) => b.createdAt - a.createdAt);
    res.json({ events });
  } catch (err) {
    res.status(500).json({ error: "Failed to scan history." });
  }
});

app.post("/api/admin/start-event", (req, res) => {
  try {
    db.prepare(
      "UPDATE settings SET value = 'active' WHERE key = 'eventStatus'",
    ).run();
    db.prepare(
      "UPDATE settings SET value = ? WHERE key = 'last_start_time'",
    ).run(new Date().toISOString());

    const eventName = getEventName();
    const eventDate =
      db.prepare("SELECT value FROM settings WHERE key = 'eventDate'").get()
        ?.value || "";

    io.emit("status_change", {
      status: "active",
      eventName,
      eventDate,
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to flip switch" });
  }
});

app.post("/api/admin/end-event", (req, res) => {
  const eventName = getEventName();
  saveRegisteredLogToDisk(eventName);
  db.prepare(
    "UPDATE settings SET value = 'ended' WHERE key = 'eventStatus'",
  ).run();

  const eventDate =
    db.prepare("SELECT value FROM settings WHERE key = 'eventDate'").get()
      ?.value || "";

  io.emit("status_change", {
    status: "ended",
    eventName,
    eventDate,
  });
  console.log(`🛑 Event Ended. Registrations locked and saved.`);
  res.json({ success: true });
});

app.post("/api/admin/reset-system", (req, res) => {
  try {
    db.transaction(() => {
      db.prepare("DELETE FROM guests").run();
      db.prepare("DELETE FROM attendance_logs").run();
      db.prepare(
        "UPDATE settings SET value = 'empty' WHERE key = 'eventStatus'",
      ).run();
      db.prepare(
        "UPDATE settings SET value = '' WHERE key = 'eventName'",
      ).run();
      db.prepare(
        "UPDATE settings SET value = '' WHERE key = 'eventDate'",
      ).run();
    })();

    io.emit("status_change", {
      status: "empty",
      eventName: "",
      eventDate: "",
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to reset system" });
  }
});

app.post("/api/admin/toggle-freeze", (req, res) => {
  try {
    const { isFrozen } = req.body; // Expects a boolean
    db.prepare(
      "INSERT OR REPLACE INTO settings (key, value) VALUES ('is_frozen', ?)",
    ).run(isFrozen ? "true" : "false");

    // Broadcast the freeze state instantly to all connected helper laptops
    io.emit("system_freeze", { status: isFrozen });

    res.json({ success: true, isFrozen });
  } catch (err) {
    console.error("❌ Freeze Toggle Error:", err);
    res.status(500).json({ error: "Failed to toggle registration freeze" });
  }
});

// Update your existing current-state API so the Admin Dashboard remembers the switch state on refresh:
app.get("/api/admin/current-state", (req, res) => {
  const eventName =
    db.prepare("SELECT value FROM settings WHERE key = 'eventName'").get()
      ?.value || "";
  const eventDate =
    db.prepare("SELECT value FROM settings WHERE key = 'eventDate'").get()
      ?.value || "";
  const eventStatus =
    db.prepare("SELECT value FROM settings WHERE key = 'eventStatus'").get()
      ?.value || "empty";

  // NEW: Grab the freeze state
  const isFrozen =
    db.prepare("SELECT value FROM settings WHERE key = 'is_frozen'").get()
      ?.value === "true";

  res.json({
    eventName,
    eventDate,
    eventStatus,
    isFrozen, // Send to UI
    activeMachines: Array.from(activeMachines.values()),
  });
});

// ─── OS INTEGRATION ───────────────────────────────────────────────────────────
app.post("/api/admin/open-folder", (req, res) => {
  try {
    const eventName = getEventName();
    if (!eventName || eventName === "empty" || eventName === "unnamed_event")
      return res.status(400).json({ error: "No active event to open." });

    const folderPath = getEventFolder(eventName);
    if (!fs.existsSync(folderPath))
      return res
        .status(404)
        .json({ error: "Event folder does not exist yet." });

    let command;
    switch (process.platform) {
      case "darwin":
        command = `open "${folderPath}"`;
        break;
      case "win32":
        command = `explorer "${folderPath.replace(/\//g, "\\")}"`;
        break;
      default:
        command = `xdg-open "${folderPath}"`;
        break;
    }

    exec(command, (err) => {
      if (err)
        console.warn(
          "⚠️ OS folder open warning (safe to ignore):",
          err.message,
        );
      res.json({ success: true });
    });
  } catch (err) {
    console.error("Folder open error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// ─── MULTI-SHEET RERUN ENGINE ─────────────────────────────────────────────────
// ──────────────────────────────────────────────────────────────────────────────
// BUG FIX — "allowNewRegistrations" filter broken on Session 2+
//
// ROOT CAUSE: saveRegisteredLogToDisk was saving the file as:
//   {name}_attendance_log.xlsx
// but this handler was looking for:
//   {name}_attendance-sheet.xlsx   ← wrong suffix, file was NEVER found
//
// FIX: Both sides now call getAttendanceLogFileName() so the name never drifts.
//
// SECONDARY FIX — sheet name regex:
// Sheets are written as "Session_1", "Session_2" (capital S).
// We now use /^Session_\d+$/ so stray sheets with similar prefixes are ignored.
// ──────────────────────────────────────────────────────────────────────────────
// ─── MULTI-SHEET RERUN ENGINE ─────────────────────────────────────────────────

app.post("/api/admin/rerun-old-event", (req, res) => {
  const { eventName } = req.body;
  // Ensure boolean evaluation regardless of how the frontend sends it
  const allowNewRegistrations =
    req.body.allowNewRegistrations === true ||
    req.body.allowNewRegistrations === "true";

  const currentEventName = db
    .prepare("SELECT value FROM settings WHERE key = 'eventName'")
    .get()?.value;
  const guestCount = db
    .prepare("SELECT COUNT(*) as count FROM guests")
    .get().count;

  try {
    let nextNum = 1;

    // ─── SCENARIO A: FAST NON-DESTRUCTIVE ADVANCE (Same Event -> Next Day) ───
    // Bypasses Excel entirely to prevent parsing errors and save time
    if (currentEventName === eventName && guestCount > 0) {
      console.log(
        `⚡ Performing Fast Non-Destructive Session Advance for ${eventName}`,
      );

      const currentSessionPath =
        db
          .prepare(
            "SELECT value FROM settings WHERE key = 'currentSessionPath'",
          )
          .get()?.value || "session_1";
      const currentNum =
        parseInt(currentSessionPath.replace("session_", "")) || 1;
      nextNum = currentNum + 1;
      const newSessionName = `session_${nextNum}`;

      db.transaction(() => {
        db.prepare(
          "UPDATE settings SET value = ? WHERE key = 'currentSessionPath'",
        ).run(newSessionName);

        // This is the filter logic fix:
        if (allowNewRegistrations) {
          // If true: Unlock everyone so they can check in again for Day 2.
          db.prepare("UPDATE guests SET attended = 0").run();
        }
        // If false: We do nothing. Those who checked in on Day 1 stay locked (attended=1).

        db.prepare(
          "UPDATE settings SET value = 'active' WHERE key = 'eventStatus'",
        ).run();
        db.prepare(
          "UPDATE settings SET value = ? WHERE key = 'last_start_time'",
        ).run(new Date().toISOString());
      })();
    }

    // ─── SCENARIO B: FULL EXCEL REBUILD (Disaster Recovery / Loading Past Event) ───
    else {
      console.log(`📂 Performing Full Excel Rebuild for ${eventName}`);
      const eventFolder = path.join(ASSETS_ROOT, sanitizeFileName(eventName));
      const initialPath = path.join(eventFolder, "original_masterlist.xlsx");
      const registeredLogPath = path.join(
        eventFolder,
        getAttendanceLogFileName(eventName),
      );

      if (!fs.existsSync(initialPath))
        return res.status(404).json({ error: "Original Masterlist missing." });

      const folders = fs
        .readdirSync(eventFolder)
        .filter((f) => f.startsWith("session_"));
      nextNum =
        folders.length > 0
          ? Math.max(
              ...folders.map((f) => parseInt(f.replace("session_", "")) || 0),
            ) + 1
          : 1;
      const newSessionName = `session_${nextNum}`;

      db.transaction(() => {
        db.prepare("DELETE FROM guests").run();
        db.prepare("DELETE FROM attendance_logs").run();

        const insertGuest = db.prepare(
          `INSERT INTO guests (clientId, id, name, gender, phone, dept, attended, sessions_attended) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        );
        const insertLog = db.prepare(
          `INSERT INTO attendance_logs (clientId, sessionNum, regTime, isAuthorizedClaim, representativeName, photoPath, sigPath, workstation) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        );

        if (fs.existsSync(registeredLogPath)) {
          const regWb = xlsx.readFile(registeredLogPath);
          const masterSheet =
            regWb.Sheets["Master Overview"] ||
            regWb.Sheets[regWb.SheetNames[0]];
          const masterRows = xlsx.utils.sheet_to_json(masterSheet);

          for (const row of masterRows) {
            const clientId = (row["CLIENTID"] || "").toString().trim();
            if (!clientId) continue;

            // FIX: Force to string before trimming to prevent Integer crash
            const history = (row["Sessions Attended"] || "").toString().trim();
            const hasAttended = history !== "";
            const attendedFlag = !allowNewRegistrations && hasAttended ? 1 : 0;

            insertGuest.run(
              clientId,
              (row["EMPLOYEE ID"] || "").toString().trim(),
              row["Name of Client"] || "Unknown",
              row["Gender"] || "",
              row["Cellphone Number"] || "",
              row["Department/Remarks"] || "",
              attendedFlag,
              history,
            );
          }

          const sessionSheets = regWb.SheetNames.filter((n) =>
            /^Session_\d+$/.test(n),
          );
          for (const sheetName of sessionSheets) {
            const sNum = sheetName.replace("Session_", "");
            const rows = xlsx.utils.sheet_to_json(regWb.Sheets[sheetName]);
            for (const row of rows) {
              const clientId = (row["CLIENTID"] || "").toString().trim();
              if (!clientId) continue;
              insertLog.run(
                clientId,
                sNum,
                row["Registration Time"] || "",
                row["Authorized Claim"] === "YES" ? 1 : 0,
                row["Representative Name"] || "",
                row["Captured Photo"]?.includes("/assets/")
                  ? row["Captured Photo"].split("/assets/")[1]
                  : null,
                row["Signature"]?.includes("/assets/")
                  ? row["Signature"].split("/assets/")[1]
                  : null,
                row["Workstation"] || "",
              );
            }
          }
        } else {
          const fallbackWb = xlsx.readFile(initialPath);
          const rows = xlsx.utils.sheet_to_json(
            fallbackWb.Sheets[fallbackWb.SheetNames[0]],
          );
          for (const row of rows) {
            const clientId = (row["CLIENTID"] || "").toString().trim();
            if (!clientId) continue;
            insertGuest.run(
              clientId,
              (row["EMPLOYEE ID"] || "").toString().trim(),
              row["Name of Client"] || "Unknown",
              row["Gender"] || "",
              row["Cellphone Number"] || "",
              row["Others/Remarks"] || "",
              0,
              "",
            );
          }
        }

        db.prepare(
          "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
        ).run("currentSessionPath", newSessionName);
        db.prepare("UPDATE settings SET value = ? WHERE key = 'eventName'").run(
          eventName,
        );
        db.prepare(
          "UPDATE settings SET value = 'active' WHERE key = 'eventStatus'",
        ).run();
        db.prepare(
          "UPDATE settings SET value = ? WHERE key = 'last_start_time'",
        ).run(new Date().toISOString());
      })();
    }

    const eventDate =
      db.prepare("SELECT value FROM settings WHERE key = 'eventDate'").get()
        ?.value || "";
    io.emit("status_change", { status: "active", eventName, eventDate });
    res.json({ success: true, session: nextNum });
  } catch (err) {
    console.error("❌ Rerun Error:", err);
    res
      .status(500)
      .json({ error: "Rerun failed. Check terminal for logic errors." });
  }
});

// ─── REGISTRATION ─────────────────────────────────────────────────────────────
app.post("/api/register", (req, res) => {
  const {
    clientId,
    isProxy,
    representativeName,
    photo,
    signature,
    stationId,
    isAdminBypass,
  } = req.body;
  const eventName = getEventName();
  const currentSessionNum = getCurrentSessionNumber();
  const currentSessionPath = `session_${currentSessionNum}`;
  const { photoDir, sigDir } = ensureEventFolders(eventName);

  try {
    const existingGuest = db
      .prepare(
        "SELECT attended, sessions_attended FROM guests WHERE clientId = ?",
      )
      .get(clientId);

    if (!existingGuest)
      return res.status(404).json({ error: "Guest not found." });

    // Duplicate detection natively handled here
    if (existingGuest.attended === 1) {
      return res.status(400).json({
        error:
          "Client already claimed their registration during this event phase.",
      });
    }

    const eventSlug = sanitizeFileName(eventName);
    const photoName = `${clientId}_${currentSessionPath}_photo.jpg`;
    const sigName = `${clientId}_${currentSessionPath}_sig.png`;
    const photoPath = `${eventSlug}/${currentSessionPath}/photos/${photoName}`;
    let sigPath = null;

    if (photo && photo.includes("base64,")) {
      fs.writeFileSync(
        path.join(photoDir, photoName),
        Buffer.from(photo.split(",")[1], "base64"),
      );
    }

    if (signature && signature.includes("base64,")) {
      sigPath = `${eventSlug}/${currentSessionPath}/signatures/${sigName}`;
      fs.writeFileSync(
        path.join(sigDir, sigName),
        Buffer.from(signature.split(",")[1], "base64"),
      );
    }

    const attendedSessions = existingGuest.sessions_attended
      ? existingGuest.sessions_attended.split(",").filter(Boolean)
      : [];
    if (!attendedSessions.includes(currentSessionNum.toString())) {
      attendedSessions.push(currentSessionNum.toString());
    }

    const newSessionHistory = attendedSessions.join(",");
    const formattedTime = new Date().toISOString();

    db.transaction(() => {
      db.prepare(
        `UPDATE guests SET attended = 1, sessions_attended = ? WHERE clientId = ?`,
      ).run(newSessionHistory, clientId);

      // Added isBypass to the INSERT statement
      db.prepare(
        `INSERT INTO attendance_logs (clientId, sessionNum, regTime, isAuthorizedClaim, representativeName, photoPath, sigPath, workstation, isBypass) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        clientId,
        currentSessionNum.toString(),
        formattedTime,
        isProxy ? 1 : 0,
        isProxy ? representativeName : "",
        photo && photo.includes("base64,") ? photoPath : null,
        sigPath,
        stationId || "Unknown",
        isAdminBypass ? 1 : 0, // Flag as bypass if true
      );
    })();

    const updatedUser = db
      .prepare("SELECT * FROM guests WHERE clientId = ?")
      .get(clientId);
    const latestLog = db
      .prepare(
        "SELECT * FROM attendance_logs WHERE clientId = ? ORDER BY logId DESC LIMIT 1",
      )
      .get(clientId);

    io.emit("new_registration", { ...updatedUser, ...latestLog });
    res.json({ success: true });
  } catch (err) {
    console.error("❌ Registration Error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.delete("/api/admin/remove-registrations", (req, res) => {
  const { ids } = req.body;

  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ error: "No IDs provided." });
  }

  // Get the current active session to coordinate immediate UI state refreshes
  const currentSessionPath =
    db
      .prepare("SELECT value FROM settings WHERE key = 'currentSessionPath'")
      .get()?.value || "session_1";
  const currentSessionNum = currentSessionPath.replace("session_", "");

  try {
    db.transaction(() => {
      for (const targetId of ids) {
        // 1. SMART LOOKUP: Find the guest's profile using either clientId OR Employee ID
        const guest = db
          .prepare(
            "SELECT clientId, sessions_attended FROM guests WHERE clientId = ? OR id = ?",
          )
          .get(targetId, targetId);

        if (!guest) continue; // Profile missing, skip safely

        const actualClientId = guest.clientId;

        // 2. DYNAMIC SESSION PURGE: Instead of restricting to the current session,
        // we look at every single session this specific user has ever checked into.
        let sessions = guest.sessions_attended
          ? guest.sessions_attended.split(",").filter(Boolean)
          : [];

        // Wipe their attendance logs from ALL sessions they were tracked in
        for (const sessionNum of sessions) {
          db.prepare(
            "DELETE FROM attendance_logs WHERE clientId = ? AND sessionNum = ?",
          ).run(actualClientId, sessionNum);
        }

        // 3. COMPLETELY REVERT HISTORY VALUES
        // Completely strip out all session traces so they are fully fresh
        const newHistory = "";
        const isAttended = 0; // Revert check-in flag all the way down to 0

        db.prepare(
          "UPDATE guests SET attended = ?, sessions_attended = ? WHERE clientId = ?",
        ).run(isAttended, newHistory, actualClientId);
      }
    })();

    // 4. INSTANT FILE OVERWRITE SYNC
    const eventName = getEventName();
    if (eventName && eventName !== "empty") {
      saveRegisteredLogToDisk(eventName);
      console.log(
        `♻️ All historic session logs and master Excel tracks completely rebuilt for: ${eventName}`,
      );
    }

    // 5. WEBSOCKET BROADCAST
    const eventDate =
      db.prepare("SELECT value FROM settings WHERE key = 'eventDate'").get()
        ?.value || "";
    io.emit("status_change", { status: "active", eventName, eventDate });

    res.json({ success: true, count: ids.length });
  } catch (err) {
    console.error("❌ Cross-Session Bulk Delete Error:", err);
    res
      .status(500)
      .json({ error: "Failed to delete historical registration records." });
  }
});

// ─── EXPORT ───────────────────────────────────────────────────────────────────

app.get("/api/admin/export/xlsx", (req, res) => {
  const eventName = getEventName() || "dsees";
  try {
    const logData = saveRegisteredLogToDisk(eventName);
    if (!logData)
      return res.status(400).json({ error: "No attendees recorded yet." });
    const buffer = xlsx.write(logData.wb, { type: "buffer", bookType: "xlsx" });
    res.header(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.attachment(logData.fileName).send(buffer);
  } catch (err) {
    console.error("❌ Export Error:", err);
    res.status(500).json({ error: "Failed to generate Excel export" });
  }
});

// ─── PDF CHART HELPERS ────────────────────────────────────────────────────────

const generateChartData = () => {
  const guests = db.prepare("SELECT * FROM guests WHERE attended = 1").all();
  const genderCounts = {};
  const deptCounts = {};
  const claimCounts = { "Self Claim": 0, "Representative Claim": 0 };

  const currentSessionNum = (
    db
      .prepare("SELECT value FROM settings WHERE key = 'currentSessionPath'")
      .get()?.value || "session_1"
  ).replace("session_", "");
  const logs = db
    .prepare("SELECT * FROM attendance_logs WHERE sessionNum = ?")
    .all(currentSessionNum);

  guests.forEach((g) => {
    genderCounts[g.gender || "N/A"] =
      (genderCounts[g.gender || "N/A"] || 0) + 1;
    deptCounts[g.dept || "N/A"] = (deptCounts[g.dept || "N/A"] || 0) + 1;
  });
  logs.forEach((l) => {
    if (l.isAuthorizedClaim === 1) claimCounts["Representative Claim"]++;
    else claimCounts["Self Claim"]++;
  });

  return { genderCounts, deptCounts, claimCounts };
};

const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? [
        parseInt(result[1], 16),
        parseInt(result[2], 16),
        parseInt(result[3], 16),
      ]
    : [0, 0, 0];
};

const drawPieChart = (pdf, centerX, centerY, radius, data, colors) => {
  const total = Object.values(data).reduce((a, b) => a + b, 0);
  if (total === 0) return;

  let currentAngle = -Math.PI / 2;

  Object.values(data).forEach((value, index) => {
    const sliceAngle = (value / total) * 2 * Math.PI;
    const steps = Math.max(8, Math.ceil(sliceAngle * radius));

    const points = [[centerX, centerY]];
    for (let i = 0; i <= steps; i++) {
      const angle = currentAngle + (i / steps) * sliceAngle;
      points.push([
        centerX + radius * Math.cos(angle),
        centerY + radius * Math.sin(angle),
      ]);
    }
    points.push([centerX, centerY]);

    const [r, g, b] = hexToRgb(colors[index % colors.length]);
    pdf.setFillColor(r, g, b);
    pdf.setDrawColor(r, g, b);

    const sf = pdf.internal.scaleFactor;
    const ph = pdf.internal.pageSize.getHeight();

    pdf.saveGraphicsState();
    pdf.internal.write(
      `${(points[0][0] * sf).toFixed(2)} ${((ph - points[0][1]) * sf).toFixed(2)} m`,
    );
    for (let i = 1; i < points.length; i++) {
      pdf.internal.write(
        `${(points[i][0] * sf).toFixed(2)} ${((ph - points[i][1]) * sf).toFixed(2)} l`,
      );
    }
    pdf.internal.write("f");
    pdf.restoreGraphicsState();

    currentAngle += sliceAngle;
  });
};

const drawPieChartWithLegend = (
  pdf,
  title,
  data,
  colors,
  startX,
  startY,
  radius = 25,
) => {
  pdf.setFontSize(12);
  pdf.setFont(undefined, "bold");
  pdf.text(title, startX, startY);

  const total = Object.values(data).reduce((a, b) => a + b, 0);
  if (total === 0) {
    pdf.setFontSize(10);
    pdf.setFont(undefined, "normal");
    pdf.text("No data available", startX, startY + 10);
    return startY + 20;
  }

  const centerX = startX + radius + 5;
  const centerY = startY + radius + 10;
  drawPieChart(pdf, centerX, centerY, radius, data, colors);

  let legendX = centerX + radius + 15;
  let legendY = startY + 15;

  Object.entries(data).forEach(([label, value], index) => {
    const percentage = ((value / total) * 100).toFixed(1);
    pdf.setFillColor(...hexToRgb(colors[index % colors.length]));
    pdf.rect(legendX, legendY, 4, 4, "F");
    pdf.setFontSize(9);
    pdf.setFont(undefined, "normal");
    const truncLabel =
      label.length > 25 ? label.substring(0, 22) + "..." : label;
    pdf.text(
      `${truncLabel}: ${value} (${percentage}%)`,
      legendX + 6,
      legendY + 3,
    );
    legendY += 7;
  });

  return Math.max(legendY, centerY + radius) + 15;
};

app.post("/api/admin/generate-report", (req, res) => {
  try {
    const eventName = getEventName();
    const eventDate =
      db.prepare("SELECT value FROM settings WHERE key = 'eventDate'").get()
        ?.value || "N/A";
    const guests = db.prepare("SELECT * FROM guests WHERE attended = 1").all();

    if (guests.length === 0)
      return res.status(400).json({ error: "No attendees recorded yet." });

    const { genderCounts, deptCounts, claimCounts } = generateChartData();
    const reportGenTime = new Date().toLocaleString();

    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const colors = [
      "#FF3B30",
      "#FF9500",
      "#FFCC00",
      "#34C759",
      "#32ADE6",
      "#007AFF",
      "#AF52DE",
      "#FF2D55",
    ];

    pdf.setFontSize(28);
    pdf.setFont(undefined, "bold");
    pdf.text(eventName, pageWidth / 2, 60, { align: "center" });
    pdf.setFontSize(14);
    pdf.setFont(undefined, "normal");
    pdf.text(`Event Date: ${eventDate}`, pageWidth / 2, 85, {
      align: "center",
    });
    pdf.setFontSize(11);
    pdf.setFont(undefined, "italic");
    pdf.text(`Report Generated: ${reportGenTime}`, pageWidth / 2, 105, {
      align: "center",
    });
    pdf.setFontSize(12);
    pdf.setFont(undefined, "bold");
    pdf.text(`Total Attendees: ${guests.length}`, pageWidth / 2, 130, {
      align: "center",
    });

    pdf.addPage();
    pdf.setFontSize(16);
    pdf.setFont(undefined, "bold");
    pdf.text("Attendance Statistics - Overview", 15, 15);

    let currentY = 25;
    currentY = drawPieChartWithLegend(
      pdf,
      "Gender Distribution",
      genderCounts,
      colors,
      20,
      currentY,
      25,
    );

    const topDepts = {};
    const sortedDepts = Object.entries(deptCounts).sort((a, b) => b[1] - a[1]);
    let otherCount = 0;
    sortedDepts.forEach((d, i) => {
      if (i < 6) topDepts[d[0]] = d[1];
      else otherCount += d[1];
    });
    if (otherCount > 0) topDepts["Others"] = otherCount;
    currentY = drawPieChartWithLegend(
      pdf,
      "Department Distribution (Top 6)",
      topDepts,
      colors,
      20,
      currentY,
      25,
    );

    pdf.addPage();
    pdf.setFontSize(16);
    pdf.setFont(undefined, "bold");
    pdf.text("Attendance Statistics - Claim Type (Active Phase)", 15, 15);
    drawPieChartWithLegend(
      pdf,
      "Claim Type Distribution",
      claimCounts,
      colors,
      20,
      25,
      30,
    );

    pdf.addPage();
    pdf.setFontSize(14);
    pdf.setFont(undefined, "bold");
    pdf.text("Detailed Attendance Summary", 15, 15);

    autoTable(pdf, {
      head: [
        [
          "ClientID",
          "Name",
          "Employee ID",
          "Department",
          "Gender",
          "Sessions Attended",
        ],
      ],
      body: guests.map((g) => [
        g.clientId,
        g.name || "N/A",
        g.id || "N/A",
        g.dept || "N/A",
        g.gender || "N/A",
        g.sessions_attended || "1",
      ]),
      startY: 25,
      theme: "grid",
      headStyles: {
        fillColor: [76, 161, 84],
        textColor: [255, 255, 255],
        fontSize: 8,
      },
      bodyStyles: { fontSize: 7 },
      alternateRowStyles: { fillColor: [240, 240, 240] },
      margin: { top: 25, right: 10, bottom: 15, left: 10 },
      didDrawPage: (data) => {
        pdf.setFontSize(8);
        pdf.text(
          `Page ${data.pageNumber} of ${pdf.internal.getNumberOfPages()}`,
          pageWidth / 2,
          pageHeight - 8,
          { align: "center" },
        );
      },
    });

    const pdfBuffer = Buffer.from(pdf.output("arraybuffer"));
    res.header("Content-Type", "application/pdf");
    res.header(
      "Content-Disposition",
      `attachment; filename="${sanitizeFileName(eventName)}_report_${Date.now()}.pdf"`,
    );
    res.send(pdfBuffer);
  } catch (err) {
    console.error("❌ Report Generation Error:", err);
    res
      .status(500)
      .json({ error: "Failed to generate report", details: err.message });
  }
});

// ─── STATS & HISTORY ──────────────────────────────────────────────────────────

app.get("/api/admin/machine-history", (req, res) => {
  const startTime = db
    .prepare("SELECT value FROM settings WHERE key = 'last_start_time'")
    .get()?.value;
  const history = db
    .prepare(
      `SELECT * FROM machine_history WHERE timestamp >= ? ORDER BY timestamp DESC LIMIT 50`,
    )
    .all(startTime || "1970-01-01 00:00:00");
  res.json(history);
});

app.get("/api/admin/stats", (req, res) => {
  const totalGuests = db
    .prepare("SELECT COUNT(*) as count FROM guests")
    .get().count;
  const attendees = db
    .prepare("SELECT COUNT(*) as count FROM guests WHERE attended = 1")
    .get().count;

  const currentSessionNum = (
    db
      .prepare("SELECT value FROM settings WHERE key = 'currentSessionPath'")
      .get()?.value || "session_1"
  ).replace("session_", "");
  const proxies = db
    .prepare(
      "SELECT COUNT(*) as count FROM attendance_logs WHERE isAuthorizedClaim = 1 AND sessionNum = ?",
    )
    .get(currentSessionNum).count;

  const lastStart = db
    .prepare("SELECT value FROM settings WHERE key = 'last_start_time'")
    .get()?.value;

  let uptime = null;

  if (
    lastStart &&
    lastStart !== "1970-01-01 00:00:00" &&
    lastStart !== "1970-01-01T00:00:00.000Z"
  ) {
    const startMs = new Date(lastStart).getTime();
    const diff = Date.now() - startMs;

    if (diff >= 0 && !isNaN(diff)) {
      const hours = Math.floor(diff / 3600000)
        .toString()
        .padStart(2, "0");
      const mins = Math.floor((diff % 3600000) / 60000)
        .toString()
        .padStart(2, "0");
      const secs = Math.floor((diff % 60000) / 1000)
        .toString()
        .padStart(2, "0");
      uptime = `${hours}:${mins}:${secs}`;
    }
  }

  res.json({
    totalGuests,
    attendees,
    proxies,
    uptime,
    percentQuota:
      totalGuests > 0 ? ((attendees / totalGuests) * 100).toFixed(1) : 0,
  });
});

// Serve the compiled React frontend — MUST use __dirname, not DATA_ROOT
app.use(express.static(path.join(__dirname, "dist")));

// Catch-all: hands all non-API routes to React Router
// MUST use fs.readFileSync, NOT res.sendFile — res.sendFile breaks inside .asar
app.get(/.*/, (req, res) => {
  try {
    const html = fs.readFileSync(
      path.join(__dirname, "dist", "index.html"),
      "utf8",
    );
    res.send(html);
  } catch (err) {
    console.error("Failed to load React index.html:", err);
    res.status(500).send("Error loading frontend.");
  }
});

// ─── SERVER START ─────────────────────────────────────────────────────────────

const PORT = 5000;
server.listen(PORT, "0.0.0.0", () => {
  const nets = require("os").networkInterfaces();
  const address = Object.values(nets)
    .flat()
    .find((i) => i.family === "IPv4" && !i.internal)?.address;
  console.log(
    `\n🚀 DSE EVENTS SYSTEM BACKEND ONLINE [ENTERPRISE RELATIONAL MODE]` +
      `\nLocal:   http://localhost:${PORT}` +
      `\nNetwork: http://${address}:${PORT}` +
      `\nData:    ${DATA_ROOT}\n`,
  );
});

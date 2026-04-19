const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const Database = require("better-sqlite3");
const multer = require("multer");
const csv = require("csv-parser");
const fs = require("fs");
const path = require("path");
const { Parser } = require("json2csv");
const xlsx = require("xlsx");

// --- 1. INITIALIZATION ---
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const serverStartTime = Date.now();
let activeMachines = new Map();

// --- Inside the Socket.io logic ---
io.on("connection", (socket) => {
  socket.on("register_machine", (data) => {
    activeMachines.set(socket.id, {
      id: socket.id,
      stationId: data.stationId || "Unknown",
      ip: socket.handshake.address.replace("::ffff:", ""), // Cleaned IP
      connectedAt: new Date().toLocaleTimeString(),
    });
    io.emit("update_machines", Array.from(activeMachines.values()));

    // [NEW] On connection, tell the machine the current event status
    const currentStatus =
      db.prepare("SELECT value FROM settings WHERE key = 'eventStatus'").get()
        ?.value || "empty";
    socket.emit("status_change", { status: currentStatus });
  });

  socket.on("disconnect", () => {
    activeMachines.delete(socket.id);
    io.emit("update_machines", Array.from(activeMachines.values()));
  });
});

// --- 2. DIRECTORY & STATIC SERVING SETUP ---
const photoDir = path.join(__dirname, "assets/photos");
const sigDir = path.join(__dirname, "assets/signatures");
const uploadDir = path.join(__dirname, "uploads");

[photoDir, sigDir, uploadDir].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

app.use("/assets", express.static(path.join(__dirname, "assets")));

// --- 3. DATABASE SETUP ---
const db = new Database(path.join(__dirname, "eventfie.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
  -- [NEW] Default Status Initialization
  INSERT OR IGNORE INTO settings (key, value) VALUES ('eventStatus', 'empty');
`);

app.get("/api/admin/settings", (req, res) => {
  const name =
    db.prepare("SELECT value FROM settings WHERE key = 'eventName'").get()
      ?.value || "Unnamed Event";
  const date =
    db.prepare("SELECT value FROM settings WHERE key = 'eventDate'").get()
      ?.value || "TBA";
  // [NEW] Return status to Admin
  const status =
    db.prepare("SELECT value FROM settings WHERE key = 'eventStatus'").get()
      ?.value || "empty";
  res.json({ eventName: name, eventDate: date, eventStatus: status });
});

db.exec(`
  CREATE TABLE IF NOT EXISTS guests (
    clientId TEXT PRIMARY KEY,
    id TEXT,
    name TEXT,
    gender TEXT,
    phone TEXT,
    dept TEXT,
    attended INTEGER DEFAULT 0,
    regTime TEXT,
    isAuthorizedClaim INTEGER DEFAULT 0,
    representativeName TEXT,
    photoPath TEXT,
    sigPath TEXT,
    workstation TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_guest_search ON guests(name, id);
`);

// --- 4. MIDDLEWARE ---
app.use(cors());
app.use(express.json({ limit: "50mb" }));

app.use((req, res, next) => {
  console.log(
    `🌐 [${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`,
  );
  next();
});

const upload = multer({ dest: "uploads/" });

// --- 5. API ROUTES ---

app.get("/api/guests/search", (req, res) => {
  const { q } = req.query;
  if (!q) return res.json([]);
  const searchStr = `%${q}%`;
  const results = db
    .prepare(
      `
        SELECT * FROM guests 
        WHERE name LIKE ? 
        OR (id != '' AND id LIKE ?) 
        LIMIT 10
    `,
    )
    .all(searchStr, searchStr);
  res.json(results);
});

app.get("/api/admin/registrations", (req, res) => {
  const rows = db.prepare("SELECT * FROM guests").all();
  res.json(rows);
});

app.post("/api/admin/upload-masterlist", upload.single("file"), (req, res) => {
  const { eventName, eventDate } = req.body;
  try {
    const workbook = xlsx.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const results = xlsx.utils.sheet_to_json(worksheet);

    if (results.length > 0) {
      db.prepare(
        "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
      ).run("eventName", eventName);
      db.prepare(
        "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
      ).run("eventDate", eventDate);
      // [NEW] Set status to waiting after upload
      db.prepare(
        "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
      ).run("eventStatus", "waiting");

      db.prepare("DELETE FROM guests").run();
      const insert = db.prepare(`
                INSERT OR IGNORE INTO guests (id, clientId, name, gender, phone, dept) 
                VALUES (?, ?, ?, ?, ?, ?)
            `);

      const insertMany = db.transaction((guests) => {
        let count = 0;
        for (const g of guests) {
          const id = (g["EMPLOYEE ID"] || "").toString().trim();
          const clientId = (g["CLIENTID"] || "").toString().trim();
          const name = (g["Name of Client"] || "").toString().trim();
          if (clientId) {
            insert.run(
              id,
              clientId,
              name,
              g["Gender"] || "",
              g["Cellphone Number"] || "",
              g["Others/Remarks"] || "",
            );
            count++;
          }
        }
        return count;
      });

      const total = insertMany(results);
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);

      // [NEW] Notify all machines that a masterlist is ready
      io.emit("status_change", { status: "waiting" });

      res.json({ success: true, count: total });
    } else {
      res.status(400).json({ error: "The Excel file is empty" });
    }
  } catch (err) {
    console.error("❌ Excel Upload Error:", err);
    res.status(500).json({ error: "Failed to process Excel file" });
  }
});

// [NEW] LIFECYCLE CONTROL ROUTES
app.post("/api/admin/start-event", (req, res) => {
  db.prepare(
    "UPDATE settings SET value = 'active' WHERE key = 'eventStatus'",
  ).run();
  io.emit("status_change", { status: "active" }); // 👈 Flips all laptops to Reg Form
  res.json({ success: true });
});

app.post("/api/admin/end-event", (req, res) => {
  db.prepare(
    "UPDATE settings SET value = 'ended' WHERE key = 'eventStatus'",
  ).run();
  io.emit("status_change", { status: "ended" }); // 👈 Locks all laptops, shows summary
  res.json({ success: true });
});

app.post("/api/admin/reset-system", (req, res) => {
  // 1. Wipe Guest Data
  db.prepare("DELETE FROM guests").run();
  // 2. Clear Settings
  db.prepare(
    "UPDATE settings SET value = 'empty' WHERE key = 'eventStatus'",
  ).run();
  db.prepare("UPDATE settings SET value = '' WHERE key = 'eventName'").run();
  // 3. Clear Assets [Optional but recommended for clean slate]
  [photoDir, sigDir].forEach((dir) => {
    fs.readdirSync(dir).forEach((file) => fs.unlinkSync(path.join(dir, file)));
  });

  io.emit("status_change", { status: "empty" });
  res.json({ success: true });
});

// Register Action
app.post("/api/register", (req, res) => {
  const { clientId, isProxy, representativeName, photo, signature, stationId } =
    req.body;

  const photoName = `${clientId}_photo_${Date.now()}.jpg`;
  const sigName = `${clientId}_sig_${Date.now()}.png`;

  try {
    if (photo && photo.includes("base64,")) {
      const buffer = Buffer.from(photo.split(",")[1], "base64");
      fs.writeFileSync(path.join(photoDir, photoName), buffer);
    }
    if (signature && signature.includes("base64,")) {
      const buffer = Buffer.from(signature.split(",")[1], "base64");
      fs.writeFileSync(path.join(sigDir, sigName), buffer);
    }

    // [NEW] Fixed Audit Time Format: YYYY-MM-DD HH:MM:SS
    const now = new Date();
    const formattedTime =
      now.getFullYear() +
      "-" +
      String(now.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(now.getDate()).padStart(2, "0") +
      " " +
      String(now.getHours()).padStart(2, "0") +
      ":" +
      String(now.getMinutes()).padStart(2, "0") +
      ":" +
      String(now.getSeconds()).padStart(2, "0");

    const stmt = db.prepare(`
            UPDATE guests SET 
            attended = 1, 
            regTime = ?, 
            isAuthorizedClaim = ?, 
            representativeName = ?, 
            photoPath = ?, 
            sigPath = ?, 
            workstation = ?
            WHERE clientId = ?
        `);

    stmt.run(
      formattedTime,
      isProxy ? 1 : 0,
      isProxy ? representativeName : "",
      photoName,
      sigName,
      stationId || "Unknown",
      clientId,
    );

    const updatedUser = db
      .prepare("SELECT * FROM guests WHERE clientId = ?")
      .get(clientId);
    if (updatedUser) {
      io.emit("new_registration", updatedUser);
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  } catch (err) {
    console.error("❌ Registration Error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.get("/api/admin/export/csv", (req, res) => {
  const data = db.prepare("SELECT * FROM guests WHERE attended = 1").all();

  const formattedData = data.map((guest) => ({
    CLIENTID: guest.clientId,
    "EMPLOYEE ID": guest.id || "N/A",
    "Name of Client": guest.name,
    Gender: guest.gender,
    "Cellphone Number": guest.phone,
    "Department/Remarks": guest.dept,
    "Registration Time": guest.regTime,
    "Authorized Claim": guest.isAuthorizedClaim === 1 ? "YES" : "NO",
    "Representative Name": guest.representativeName || "N/A", // 👈 NEW: Output column for names
    "Captured Photo": guest.photoPath
      ? `http://${req.hostname}:5000/assets/photos/${guest.photoPath}`
      : "N/A",
    Signature: guest.sigPath
      ? `http://${req.hostname}:5000/assets/signatures/${guest.sigPath}`
      : "N/A",
    Workstation: guest.workstation,
  }));

  try {
    const json2csvParser = new Parser();
    const csv = json2csvParser.parse(formattedData);
    res
      .header("Content-Type", "text/csv")
      .attachment(`Heritage_Gold_Export_${Date.now()}.csv`)
      .send(csv);
  } catch (err) {
    res.status(500).json({ error: "Failed to generate export" });
  }
});

// --- New Endpoint for Admin Stats ---
app.get("/api/admin/stats", (req, res) => {
  const totalGuests = db
    .prepare("SELECT COUNT(*) as count FROM guests")
    .get().count;
  const attendees = db
    .prepare("SELECT COUNT(*) as count FROM guests WHERE attended = 1")
    .get().count;
  const proxies = db
    .prepare("SELECT COUNT(*) as count FROM guests WHERE isAuthorizedClaim = 1")
    .get().count;

  // Uptime Calculation
  const diff = Date.now() - serverStartTime;
  const hours = Math.floor(diff / 3600000)
    .toString()
    .padStart(2, "0");
  const mins = Math.floor((diff % 3600000) / 60000)
    .toString()
    .padStart(2, "0");
  const secs = Math.floor((diff % 60000) / 1000)
    .toString()
    .padStart(2, "0");

  res.json({
    totalGuests,
    attendees,
    proxies,
    uptime: `${hours}:${mins}:${secs}`,
    percentQuota:
      totalGuests > 0 ? ((attendees / totalGuests) * 100).toFixed(1) : 0,
  });
});

// --- 6. START SERVER ---
// ... (CSV Export and Stats routes remain the same) ...

const PORT = 5000;
server.listen(PORT, "0.0.0.0", () => {
  const nets = require("os").networkInterfaces();
  const address = Object.values(nets)
    .flat()
    .find((i) => i.family === "IPv4" && !i.internal)?.address;
  console.log(`
  🚀 EVENTFIE BACKEND ONLINE [LIFECYCLE MODE]
  -------------------------------------------
  Local: http://localhost:${PORT}
  Network: http://${address}:${PORT}
  -------------------------------------------
  `);
});

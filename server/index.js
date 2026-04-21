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

// Remove your old jsPDF/autotable lines and use these:
const { jsPDF } = require("jspdf");
const autoTable =
  require("jspdf-autotable").default || require("jspdf-autotable");

// --- 1. INITIALIZATION ---
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const serverStartTime = Date.now();
let activeMachines = new Map();

const assetsRoot = path.join(__dirname, "assets");
if (!fs.existsSync(assetsRoot)) fs.mkdirSync(assetsRoot, { recursive: true });

const sanitizeFileName = (value) =>
  value
    .toString()
    .trim()
    .replace(/[:*?"<>|/\\]+/g, "-")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase() || "unnamed_event";

const getEventFolder = (eventName) =>
  path.join(assetsRoot, sanitizeFileName(eventName));

const getPhotoDir = (eventName) =>
  path.join(getEventFolder(eventName), "photos");

const getSigDir = (eventName) =>
  path.join(getEventFolder(eventName), "signatures");

const ensureEventFolders = (eventName) => {
  const eventFolder = getEventFolder(eventName);
  const photoDir = getPhotoDir(eventName);
  const sigDir = getSigDir(eventName);
  [eventFolder, photoDir, sigDir].forEach((dir) => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  });
  return { eventFolder, photoDir, sigDir };
};

const getNextExportFileName = (eventName, isFinal = false) => {
  const slug = sanitizeFileName(eventName);
  const eventFolder = getEventFolder(eventName);
  if (!fs.existsSync(eventFolder))
    fs.mkdirSync(eventFolder, { recursive: true });

  if (isFinal) {
    return `${slug}_SYSGEN_FINAL.csv`;
  }

  const files = fs.readdirSync(eventFolder);
  const counts = files
    .map((file) => {
      const match = file.match(new RegExp(`^${slug}_SYSGEN_(\\d+)\\.csv$`));
      return match ? Number(match[1]) : 0;
    })
    .filter(Boolean);

  const nextCount = counts.length > 0 ? Math.max(...counts) + 1 : 1;
  return `${slug}_SYSGEN_${nextCount}.csv`;
};

const saveEventExport = (eventName, formattedData, fileName) => {
  const eventFolder = getEventFolder(eventName);
  if (!fs.existsSync(eventFolder))
    fs.mkdirSync(eventFolder, { recursive: true });
  const filePath = path.join(eventFolder, fileName);
  fs.writeFileSync(filePath, formattedData, "utf8");
  return filePath;
};

// --- 2. DIRECTORY & STATIC SERVING SETUP ---
const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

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

db.exec(`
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
`);

const getEventName = () =>
  db.prepare("SELECT value FROM settings WHERE key = 'eventName'").get()
    ?.value || "unnamed_event";

const getEventHistory = (limit = 50) =>
  db
    .prepare("SELECT * FROM machine_history ORDER BY timestamp DESC LIMIT ?")
    .all(limit);

const clearEventAssets = () => {
  if (!fs.existsSync(assetsRoot)) return;
  fs.readdirSync(assetsRoot).forEach((entry) => {
    const entryPath = path.join(assetsRoot, entry);
    if (fs.lstatSync(entryPath).isDirectory()) {
      fs.rmSync(entryPath, { recursive: true, force: true });
    }
  });
};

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

    const machineInfo = {
      id: socket.id,
      stationId,
      nickname,
      ip: clientIp,
      connectedAt: new Date().toISOString(),
      status: "connected",
    };

    activeMachines.set(socket.id, machineInfo);
    db.prepare(
      `INSERT INTO machine_history (socketId, stationId, nickname, ip, action, eventName, eventStatus, timestamp)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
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
    socket.emit("status_change", { status: eventStatus });
  });

  socket.on("disconnect", () => {
    const machineInfo = activeMachines.get(socket.id);
    const eventStatus =
      db.prepare("SELECT value FROM settings WHERE key = 'eventStatus'").get()
        ?.value || "empty";
    const eventName = getEventName();

    if (machineInfo) {
      db.prepare(
        `INSERT INTO machine_history (socketId, stationId, nickname, ip, action, eventName, eventStatus, timestamp)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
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
    }

    activeMachines.delete(socket.id);
    io.emit("update_machines", Array.from(activeMachines.values()));
  });
});

// --- 5. API ROUTES ---

// REFINED SEARCH: Case-insensitive, handles NULL values, resilient to empty strings
app.get("/api/guests/search", (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length === 0) return res.json([]);

  const searchStr = `%${q.toLowerCase()}%`;
  try {
    const results = db
      .prepare(
        `
        SELECT * FROM guests 
        WHERE LOWER(name) LIKE ? 
        OR (id IS NOT NULL AND id != '' AND LOWER(id) LIKE ?) 
        LIMIT 10
    `,
      )
      .all(searchStr, searchStr);
    res.json(results);
  } catch (err) {
    console.error("❌ Search Error:", err);
    res.status(500).json({ error: "Search failed" });
  }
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

      // [NEW] Notify all connected machines that a masterlist is ready
      io.emit("status_change", { status: "waiting" });

      console.log(
        `✅ Masterlist Uploaded: ${eventName} (${total} guests) on ${eventDate}`,
      );

      res.json({ success: true, count: total });
    } else {
      res.status(400).json({ error: "The Excel file is empty" });
    }
  } catch (err) {
    console.error("❌ Excel Upload Error:", err);
    res.status(500).json({ error: "Failed to process Excel file" });
  }
});

// The Frontend should call this in a useEffect on mount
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

// [NEW] LIFECYCLE CONTROL ROUTES
app.post("/api/admin/start-event", (req, res) => {
  db.prepare(
    "UPDATE settings SET value = 'active' WHERE key = 'eventStatus'",
  ).run();
  io.emit("status_change", { status: "active" }); // 👈 Flips all laptops to Reg Form
  console.log(`🎬 Event Started. ${activeMachines.size} machines connected.`);
  res.json({ success: true });
});

app.post("/api/admin/end-event", (req, res) => {
  db.prepare(
    "UPDATE settings SET value = 'ended' WHERE key = 'eventStatus'",
  ).run();
  io.emit("status_change", { status: "ended" }); // 👈 Locks all laptops, shows summary
  console.log(`🛑 Event Ended. Final registrations locked.`);
  res.json({ success: true });
});

app.post("/api/admin/reset-system", (req, res) => {
  try {
    // 1. Wipe Guest Data
    db.prepare("DELETE FROM guests").run();
    // 2. Clear Settings (move to new event)
    db.prepare(
      "UPDATE settings SET value = 'empty' WHERE key = 'eventStatus'",
    ).run();
    db.prepare("UPDATE settings SET value = '' WHERE key = 'eventName'").run();
    db.prepare("UPDATE settings SET value = '' WHERE key = 'eventDate'").run();
    // 3. Do NOT clear assets - they are archived with the previous event folder

    console.log(`🔄 System Ready for New Event: Guest data cleared.`);
    io.emit("status_change", { status: "empty" });
    res.json({ success: true });
  } catch (err) {
    console.error("❌ Reset Error:", err);
    res.status(500).json({ error: "Failed to reset system" });
  }
});

// Register Action
app.post("/api/register", (req, res) => {
  const { clientId, isProxy, representativeName, photo, signature, stationId } =
    req.body;

  const photoName = `${clientId}_photo_${Date.now()}.jpg`;
  const sigName = `${clientId}_sig_${Date.now()}.png`;

  try {
    const eventName = getEventName();
    const { photoDir, sigDir } = ensureEventFolders(eventName);
    const eventSlug = sanitizeFileName(eventName);
    const photoPath = `${eventSlug}/photos/${photoName}`;
    const sigPath = `${eventSlug}/signatures/${sigName}`;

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
      photoPath,
      sigPath,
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
  const baseUrl = `${req.protocol}://${req.get("host")}`;

  const formattedData = data.map((guest) => ({
    CLIENTID: guest.clientId,
    "EMPLOYEE ID": guest.id || "N/A",
    "Name of Client": guest.name,
    Gender: guest.gender,
    "Cellphone Number": guest.phone,
    "Department/Remarks": guest.dept,
    "Registration Time": guest.regTime,
    "Authorized Claim": guest.isAuthorizedClaim === 1 ? "YES" : "NO",
    "Representative Name": guest.representativeName || "N/A",
    "Captured Photo": guest.photoPath
      ? `${baseUrl}/assets/${guest.photoPath}`
      : "N/A",
    Signature: guest.sigPath ? `${baseUrl}/assets/${guest.sigPath}` : "N/A",
    Workstation: guest.workstation,
  }));

  try {
    const json2csvParser = new Parser();
    const csv = json2csvParser.parse(formattedData);
    const exportFile = `${sanitizeFileName(getEventName() || "eventfie")}_export_${Date.now()}.csv`;
    res.header("Content-Type", "text/csv").attachment(exportFile).send(csv);
  } catch (err) {
    res.status(500).json({ error: "Failed to generate export" });
  }
});

// Helper to generate pie chart data from attendees
const generateChartData = () => {
  const guests = db.prepare("SELECT * FROM guests WHERE attended = 1").all();

  // Gender distribution
  const genderCounts = {};
  guests.forEach((g) => {
    genderCounts[g.gender || "N/A"] =
      (genderCounts[g.gender || "N/A"] || 0) + 1;
  });

  // Department distribution
  const deptCounts = {};
  guests.forEach((g) => {
    deptCounts[g.dept || "N/A"] = (deptCounts[g.dept || "N/A"] || 0) + 1;
  });

  // Authorized claim distribution
  const claimCounts = {
    "Self Claim": guests.filter((g) => g.isAuthorizedClaim === 0).length,
    "Representative Claim": guests.filter((g) => g.isAuthorizedClaim === 1)
      .length,
  };

  return { genderCounts, deptCounts, claimCounts };
};

// Helper function to draw a pie chart on PDF
const drawPieChart = (pdf, centerX, centerY, radius, data, colors, startY) => {
  const total = Object.values(data).reduce((a, b) => a + b, 0);
  if (total === 0) return;

  let currentAngle = 0;
  Object.entries(data).forEach(([label, value], index) => {
    const sliceAngle = (value / total) * 360;
    const startAngleDeg = currentAngle;
    const endAngleDeg = currentAngle + sliceAngle;

    // Convert to radians
    const startAngleRad = (startAngleDeg * Math.PI) / 180;
    const endAngleRad = (endAngleDeg * Math.PI) / 180;

    // Draw the slice
    pdf.setFillColor(...hexToRgb(colors[index % colors.length]));
    pdf.setDrawColor(...hexToRgb(colors[index % colors.length]));

    // Move to center
    pdf.lines(
      [
        [
          centerX + radius * Math.cos(startAngleRad) - centerX,
          centerY + radius * Math.sin(startAngleRad) - centerY,
        ],
      ],
      centerX,
      centerY,
      undefined,
      false,
    );

    // Arc approximation using quadratic curves
    const steps = Math.ceil(Math.abs(sliceAngle) / 15); // Divide into 15-degree segments
    const points = [];
    for (let i = 0; i <= steps; i++) {
      const angle = startAngleDeg + (i / steps) * sliceAngle;
      const angleRad = (angle * Math.PI) / 180;
      points.push([
        centerX + radius * Math.cos(angleRad) - centerX,
        centerY + radius * Math.sin(angleRad) - centerY,
      ]);
    }

    pdf.lines(points, centerX, centerY, undefined, false);

    // Close the path back to center
    pdf.lines(
      [[centerX - centerX, centerY - centerY]],
      centerX,
      centerY,
      undefined,
      false,
    );

    pdf.fill();

    currentAngle += sliceAngle;
  });
};

// Helper to draw pie chart with legend
const drawPieChartWithLegend = (
  pdf,
  title,
  data,
  colors,
  x,
  y,
  chartRadius = 30,
) => {
  pdf.setFontSize(11);
  pdf.setFont(undefined, "bold");
  pdf.text(title, x, y);

  const total = Object.values(data).reduce((a, b) => a + b, 0);

  // Draw simple legend since pie chart drawing is complex
  let legendY = y + 15;
  Object.entries(data).forEach(([label, value], index) => {
    const percentage = ((value / total) * 100).toFixed(1);
    pdf.setFillColor(...hexToRgb(colors[index % colors.length]));
    pdf.rect(x, legendY, 4, 4, "F");
    pdf.setFontSize(9);
    pdf.setFont(undefined, "normal");
    pdf.text(`${label}: ${value} (${percentage}%)`, x + 8, legendY + 3);
    legendY += 8;
  });

  return legendY;
};

// Helper to convert hex to RGB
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

app.post("/api/admin/generate-report", (req, res) => {
  try {
    const eventName = getEventName();
    const eventDate =
      db.prepare("SELECT value FROM settings WHERE key = 'eventDate'").get()
        ?.value || "N/A";
    const guests = db.prepare("SELECT * FROM guests WHERE attended = 1").all();

    // Safety check: Don't generate if no one attended
    if (guests.length === 0) {
      return res.status(400).json({ error: "No attendees recorded yet." });
    }

    const { genderCounts, deptCounts, claimCounts } = generateChartData();
    const reportGenTime = new Date().toLocaleString();

    console.log(
      `📊 Generating report for ${eventName} with ${guests.length} attendees`,
    );

    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const colors = [
      "#FF6B6B",
      "#4ECDC4",
      "#45B7D1",
      "#FFA07A",
      "#98D8C8",
      "#F7DC6F",
      "#BB8FCE",
    ];

    // ===== PAGE 1: TITLE PAGE =====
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

    // ===== PAGE 2: GENDER & DEPARTMENT STATS =====
    pdf.addPage();
    pdf.setFontSize(16);
    pdf.setFont(undefined, "bold");
    pdf.text("Attendance Statistics - Overview", 15, 15);

    // Gender Summary
    pdf.setFontSize(12);
    pdf.text("Gender Distribution", 20, 35);
    const genderLabels = Object.keys(genderCounts);
    const genderData = Object.values(genderCounts);
    const genderTotal = genderData.reduce((a, b) => a + b, 0);

    let legendY = 45;
    genderLabels.forEach((label, index) => {
      const percentage = ((genderData[index] / genderTotal) * 100).toFixed(1);
      pdf.setFillColor(...hexToRgb(colors[index % colors.length]));
      pdf.rect(25, legendY, 4, 4, "F");
      pdf.setFontSize(10);
      pdf.setFont(undefined, "normal");
      pdf.text(
        `${label}: ${genderData[index]} (${percentage}%)`,
        32,
        legendY + 3,
      );
      legendY += 8;
    });

    // Department Summary (Top 10)
    pdf.setFontSize(12);
    pdf.setFont(undefined, "bold");
    pdf.text("Department Distribution (Top 10)", 110, 35);
    const deptLabels = Object.keys(deptCounts).slice(0, 10);
    const deptData = deptLabels.map((l) => deptCounts[l]);
    const deptTotal = guests.length;

    legendY = 45;
    deptLabels.forEach((label, index) => {
      const percentage = ((deptData[index] / deptTotal) * 100).toFixed(1);
      pdf.setFillColor(...hexToRgb(colors[index % colors.length]));
      pdf.rect(115, legendY, 4, 4, "F");
      pdf.setFontSize(8);
      pdf.setFont(undefined, "normal");
      const truncLabel =
        label.length > 25 ? label.substring(0, 22) + "..." : label;
      pdf.text(
        `${truncLabel}: ${deptData[index]} (${percentage}%)`,
        122,
        legendY + 3,
      );
      legendY += 7;
    });

    // ===== PAGE 3: CLAIM TYPES =====
    pdf.addPage();
    pdf.setFontSize(16);
    pdf.setFont(undefined, "bold");
    pdf.text("Attendance Statistics - Claim Type", 15, 15);

    pdf.setFontSize(12);
    pdf.text("Claim Type Distribution", 20, 40);
    const claimLabels = Object.keys(claimCounts);
    const claimData = Object.values(claimCounts);
    const claimTotal = claimData.reduce((a, b) => a + b, 0);

    legendY = 55;
    claimLabels.forEach((label, index) => {
      const percentage = ((claimData[index] / claimTotal) * 100).toFixed(1);
      pdf.setFillColor(...hexToRgb(colors[index % colors.length]));
      pdf.rect(25, legendY, 4, 4, "F");
      pdf.setFontSize(11);
      pdf.setFont(undefined, "normal");
      pdf.text(
        `${label}: ${claimData[index]} (${percentage}%)`,
        32,
        legendY + 3,
      );
      legendY += 10;
    });

    // ===== PAGE 4+: THE BIG DATA TABLE =====
    pdf.addPage();
    pdf.setFontSize(14);
    pdf.setFont(undefined, "bold");
    pdf.text("Detailed Attendance Records", 15, 15);

    const tableData = guests.map((g) => [
      g.clientId,
      g.name || "N/A",
      g.id || "N/A",
      g.dept || "N/A",
      g.gender || "N/A",
      g.isAuthorizedClaim === 1
        ? `Via ${g.representativeName || "Rep"}`
        : "Self",
      g.regTime || "N/A",
    ]);

    // REPLACE: pdf.autoTable({...})
    // WITH THIS:
    autoTable(pdf, {
      head: [
        [
          "ClientID",
          "Name",
          "Employee ID",
          "Department",
          "Gender",
          "Claim Type",
          "Registration Time",
        ],
      ],
      body: tableData,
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
        // Note: Use pdf.internal.getNumberOfPages() for total count in Node
        const pageCount = pdf.internal.getNumberOfPages();
        pdf.setFontSize(8);
        pdf.text(
          `Page ${data.pageNumber} of ${pageCount}`,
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

app.get("/api/admin/machine-history", (req, res) => {
  res.json(getEventHistory(50));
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

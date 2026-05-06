const express = require("express");
const axios = require("axios");
const http = require("http");
const { Server } = require("socket.io");
const ioClient = require("socket.io-client");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const BASE_URL = "http://localhost:5000";

let stats = {
  total: 0,
  success: 0,
  failed: 0,
  start: null,
};

// ─────────────────────────────
// FAKE CAMERA GENERATOR
// ─────────────────────────────
const generateFakeImage = (sizeKB = 50) => {
  const base64 = Buffer.alloc(sizeKB * 1024, "a").toString("base64");
  return `data:image/jpeg;base64,${base64}`;
};

// ─────────────────────────────
// REGISTER FUNCTION
// ─────────────────────────────
const registerUser = async (id, station) => {
  try {
    await axios.post(`${BASE_URL}/api/register`, {
      clientId: `C${id}`,
      isProxy: false,
      representativeName: "",
      photo: null,
      signature: null,
      stationId: station,
    });

    stats.success++;
  } catch (e) {
    console.log("❌ FAIL:", e.response?.data); // 👈 ADD THIS
    stats.failed++;
  }
};

// ─────────────────────────────
// MACHINE SIMULATION
// ─────────────────────────────
const createMachine = (id) => {
  const socket = ioClient(BASE_URL);

  socket.on("connect", () => {
    socket.emit("register_machine", {
      stationId: `TEST-${id}`,
      nickname: `Bot-${id}`,
    });
  });
};

// ─────────────────────────────
// LOAD TEST
// ─────────────────────────────
const runTest = async (users, workers) => {
  stats = { total: users, success: 0, failed: 0, start: Date.now() };

  const queue = Array.from({ length: users }, (_, i) => i + 1);

  const workerFn = async (id) => {
    createMachine(id);

    while (queue.length) {
      const user = queue.shift();
      if (!user) break;
      await registerUser(user, `TEST-${id}`);
    }
  };

  await Promise.all(Array.from({ length: workers }, (_, i) => workerFn(i + 1)));
};

// ─────────────────────────────
// LIVE STATS STREAM
// ─────────────────────────────
setInterval(() => {
  if (!stats.start) return;

  const elapsed = (Date.now() - stats.start) / 1000;
  const processed = stats.success + stats.failed;

  io.emit("stats", {
    ...stats,
    processed,
    rps: (processed / elapsed).toFixed(2),
    elapsed: elapsed.toFixed(1),
  });
}, 500);

// ─────────────────────────────
// UI ROUTE
// ─────────────────────────────
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
<title>DSE Stress Test</title>
<script src="/socket.io/socket.io.js"></script>
<style>
body { font-family: sans-serif; background:#111; color:#0f0; padding:20px }
.card { margin:10px 0 }
</style>
</head>
<body>

<h1>🚀 DSE Stress Test Dashboard</h1>

<div>
  Users: <input id="users" value="200"><br>
  Workers: <input id="workers" value="20"><br><br>
  <button onclick="start()">Start Test</button>
</div>

<div class="card">Processed: <span id="processed">0</span></div>
<div class="card">Success: <span id="success">0</span></div>
<div class="card">Failed: <span id="failed">0</span></div>
<div class="card">RPS: <span id="rps">0</span></div>
<div class="card">Time: <span id="time">0</span></div>

<canvas id="chart" width="400" height="150"></canvas>

<script>
const socket = io();

let data = [];

socket.on("stats", s => {
  document.getElementById("processed").innerText = s.processed;
  document.getElementById("success").innerText = s.success;
  document.getElementById("failed").innerText = s.failed;
  document.getElementById("rps").innerText = s.rps;
  document.getElementById("time").innerText = s.elapsed;

  data.push(s.rps);
  draw();
});

function start(){
  fetch('/start?users=' + users.value + '&workers=' + workers.value);
}

function draw(){
  const ctx = document.getElementById("chart").getContext("2d");
  ctx.clearRect(0,0,400,150);

  ctx.beginPath();
  data.forEach((v,i)=>{
    ctx.lineTo(i*5,150 - v*5);
  });
  ctx.strokeStyle = "lime";
  ctx.stroke();
}
</script>

</body>
</html>
`);
});

const setupEventProperly = async () => {
  console.log("⚙️ Setting up fresh event...");

  const xlsx = require("xlsx");
  const fs = require("fs");
  const FormData = require("form-data");

  // generate masterlist
  const data = Array.from({ length: 300 }, (_, i) => ({
    CLIENTID: `C${i + 1}`,
    "EMPLOYEE ID": `EMP${i + 1}`,
    "Name of Client": `User ${i + 1}`,
    Gender: "Male",
    "Cellphone Number": "09123456789",
    "Others/Remarks": "Test",
  }));

  const wb = xlsx.utils.book_new();
  const ws = xlsx.utils.json_to_sheet(data);
  xlsx.utils.book_append_sheet(wb, ws, "Sheet1");

  const filePath = "./temp_masterlist.xlsx";
  xlsx.writeFile(wb, filePath);

  const form = new FormData();
  form.append("file", fs.createReadStream(filePath));
  form.append("eventName", "Stress Event");
  form.append("eventDate", "2026-01-01");

  await axios.post(`${BASE_URL}/api/admin/upload-masterlist`, form, {
    headers: form.getHeaders(),
  });

  await axios.post(`${BASE_URL}/api/admin/start-event`);

  console.log("✅ Event is ACTIVE and ready\n");
};

// ─────────────────────────────
// START TEST ENDPOINT
// ─────────────────────────────
app.get("/start", async (req, res) => {
  const users = parseInt(req.query.users);
  const workers = parseInt(req.query.workers);
  await setupEventProperly();
  await runTest(users, workers);
  runTest(users, workers);
  res.send("started");
});

// ─────────────────────────────
// START SERVER
// ─────────────────────────────
server.listen(6969, () => {
  console.log("🔥 Stress UI: http://localhost:6969");
});

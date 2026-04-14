const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const Database = require('better-sqlite3');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');

// --- 1. INITIALIZATION ---
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// --- 2. DIRECTORY & STATIC SERVING SETUP ---
// Create folders for assets if they don't exist
const photoDir = path.join(__dirname, 'assets/photos');
const sigDir = path.join(__dirname, 'assets/signatures');
const uploadDir = path.join(__dirname, 'uploads');

[photoDir, sigDir, uploadDir].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Serve the assets folder so the browser can display photos
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// --- 3. DATABASE SETUP ---
const db = new Database(path.join(__dirname, 'eventfie.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS guests (
    id TEXT PRIMARY KEY,
    firstName TEXT,
    lastName TEXT,
    dept TEXT,
    clientId TEXT,
    attended INTEGER DEFAULT 0,
    regTime TEXT,
    isProxy INTEGER DEFAULT 0,
    photoPath TEXT,
    sigPath TEXT,
    workstation TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_guest_search ON guests(id, lastName, firstName);
`);

// --- 4. MIDDLEWARE ---
app.use(cors());
// IMPORTANT: Increased limit to allow large Base64 photo strings
app.use(express.json({ limit: '50mb' }));

app.use((req, res, next) => {
    console.log(`🌐 [${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
    next();
});

const upload = multer({ dest: 'uploads/' });

// --- 5. API ROUTES ---

// Search Route
app.get('/api/guests/search', (req, res) => {
    const { q } = req.query;
    if (!q) return res.json([]);
    const searchStr = `%${q}%`;
    const results = db.prepare(`
        SELECT * FROM guests 
        WHERE id LIKE ? OR firstName LIKE ? OR lastName LIKE ? 
        LIMIT 10
    `).all(searchStr, searchStr, searchStr);
    res.json(results);
});

// Admin Registrations List
app.get('/api/admin/registrations', (req, res) => {
    const rows = db.prepare("SELECT * FROM guests").all();
    res.json(rows);
});

// CSV Upload Route
app.post('/api/admin/upload-masterlist', upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const results = [];
    const filePath = req.file.path;

    fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => {
            const clean = {};
            Object.keys(data).forEach(key => {
                const cleanKey = key.trim().replace(/^\uFEFF/, '');
                clean[cleanKey] = data[key];
            });
            results.push(clean);
        })
        .on('end', () => {
            if (results.length > 0) {
                db.prepare("DELETE FROM guests").run();
                const insert = db.prepare(`
                    INSERT OR IGNORE INTO guests (id, firstName, lastName, dept, clientId) 
                    VALUES (?, ?, ?, ?, ?)
                `);

                const insertMany = db.transaction((guests) => {
                    let count = 0;
                    for (const g of guests) {
                        const vals = Object.values(g);
                        const id = (g["EmployeeID"] || vals[0] || '').toString().trim();
                        const fname = (g["firstname"] || vals[1] || '').toString().trim();
                        const lname = (g["lastname"] || vals[2] || '').toString().trim();
                        const dept = (g["department"] || vals[3] || '').toString().trim();
                        const cid = (g["ClientID"] || vals[4] || '').toString().trim();

                        if (id) {
                            insert.run(id, fname, lname, dept, cid);
                            count++;
                        }
                    }
                    return count;
                });

                const total = insertMany(results);
                res.json({ success: true, count: total });
            }
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        });
});

// Register Action (Updated with File Saving Logic)
app.post('/api/register', (req, res) => {
    const { id, isProxy, photo, signature, stationId } = req.body;
    
    // Generate unique filenames
    const photoName = `${id}_photo_${Date.now()}.jpg`;
    const sigName = `${id}_sig_${Date.now()}.png`;

    try {
        // Save Photo File
        if (photo && photo.includes('base64,')) {
            const buffer = Buffer.from(photo.split(',')[1], 'base64');
            fs.writeFileSync(path.join(photoDir, photoName), buffer);
        }

        // Save Signature File
        if (signature && signature.includes('base64,')) {
            const buffer = Buffer.from(signature.split(',')[1], 'base64');
            fs.writeFileSync(path.join(sigDir, sigName), buffer);
        }

        const stmt = db.prepare(`
            UPDATE guests SET 
            attended = 1, regTime = ?, isProxy = ?, 
            photoPath = ?, sigPath = ?, workstation = ?
            WHERE id = ?
        `);
        
        const info = stmt.run(
            new Date().toISOString(), 
            isProxy ? 1 : 0, 
            photoName, 
            sigName, 
            stationId || 'Unknown', 
            id
        );

        if (info.changes > 0) {
            const updatedUser = db.prepare("SELECT * FROM guests WHERE id = ?").get(id);
            io.emit('new_registration', updatedUser); 
            res.json({ success: true });
        } else {
            res.status(404).json({ error: "User not found" });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// --- 6. START SERVER ---
const PORT = 5000;
server.listen(PORT, '0.0.0.0', () => {
    const nets = require('os').networkInterfaces();
    const address = Object.values(nets).flat().find(i => i.family === 'IPv4' && !i.internal)?.address;
    console.log(`
  🚀 EVENTFIE BACKEND ONLINE
  -------------------------------------------
  Local: http://localhost:${PORT}
  Network: http://${address}:${PORT}
  -------------------------------------------
  `);
});
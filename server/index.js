const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const Database = require('better-sqlite3');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');
const { Parser } = require('json2csv');
const { jsPDF } = require('jspdf');
require('jspdf-autotable');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json({ limit: '50mb' })); 

// 📁 STATIC ASSETS: Serve photos and signatures so the Admin UI can see them
app.use('/assets', express.static(path.join(__dirname, 'assets')));

const folders = ['./uploads', './assets/photos', './assets/signatures'];
folders.forEach(f => { if (!fs.existsSync(f)) fs.mkdirSync(f, { recursive: true }); });

const db = new Database(path.join(__dirname, 'eventfie.db'));

// --- DB INITIALIZATION ---
db.exec(`
  CREATE TABLE IF NOT EXISTS guests (
    id TEXT PRIMARY KEY, firstName TEXT, lastName TEXT, dept TEXT, clientId TEXT,
    attended INTEGER DEFAULT 0, regTime TEXT, isProxy INTEGER DEFAULT 0,
    photoPath TEXT, sigPath TEXT, workstation TEXT
  );

  CREATE TABLE IF NOT EXISTS event_settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// 1. EVENT SETTINGS (Persistence)
app.get('/api/event/settings', (req, res) => {
    const settings = db.prepare("SELECT * FROM event_settings").all();
    const config = settings.reduce((acc, s) => ({ ...acc, [s.key]: s.value }), {});
    res.json(config);
});

app.post('/api/event/setup', (req, res) => {
    const { eventName, eventDate } = req.body;
    const stmt = db.prepare("INSERT OR REPLACE INTO event_settings (key, value) VALUES (?, ?)");
    stmt.run('eventName', eventName || 'Unnamed Event');
    stmt.run('eventDate', eventDate || '');
    stmt.run('status', 'active');
    res.json({ success: true });
});

// 2. REGISTRATION (With Image Saving)
app.post('/api/register', (req, res) => {
    const { id, isProxy, photo, signature, stationId } = req.body;
    const timestamp = new Date().toISOString();
    
    // Save Base64 strings as physical files
    const photoName = `${id}_photo_${Date.now()}.jpg`;
    const sigName = `${id}_sig_${Date.now()}.png`;
    
    try {
        if (photo) fs.writeFileSync(`./assets/photos/${photoName}`, photo.split(';base64,').pop(), {encoding: 'base64'});
        if (signature) fs.writeFileSync(`./assets/signatures/${sigName}`, signature.split(';base64,').pop(), {encoding: 'base64'});

        const stmt = db.prepare(`
            UPDATE guests SET 
            attended = 1, regTime = ?, isProxy = ?, 
            photoPath = ?, sigPath = ?, workstation = ?
            WHERE id = ?
        `);

        const info = stmt.run(timestamp, isProxy ? 1 : 0, photoName, sigName, stationId, id);
        if (info.changes > 0) {
            const user = db.prepare("SELECT * FROM guests WHERE id = ?").get(id);
            io.emit('new_registration', user);
            res.json({ success: true });
        } else {
            res.status(404).json({ error: "User not found" });
        }
    } catch (err) {
        res.status(500).json({ error: "File storage failed" });
    }
});

// 3. MASTERLIST UPLOAD (Positional Logic)
const upload = multer({ dest: 'uploads/' });
app.post('/api/admin/upload-masterlist', upload.single('file'), (req, res) => {
    const results = [];
    fs.createReadStream(req.file.path).pipe(csv()).on('data', (d) => results.push(d)).on('end', () => {
        db.prepare("DELETE FROM guests").run();
        const insert = db.prepare(`INSERT OR IGNORE INTO guests (id, firstName, lastName, dept, clientId) VALUES (?, ?, ?, ?, ?)`);
        db.transaction((rows) => {
            for (const r of rows) {
                const v = Object.values(r);
                if (v[0]) insert.run(v[0].trim(), v[1]?.trim() || '', v[2]?.trim() || '', v[3]?.trim() || '', v[4]?.trim() || '');
            }
        })(results);
        fs.unlinkSync(req.file.path);
        res.json({ success: true, count: results.length });
    });
});

// 4. SEARCH
app.get('/api/guests/search', (req, res) => {
    const q = `%${req.query.q}%`;
    res.json(db.prepare("SELECT * FROM guests WHERE id LIKE ? OR firstName LIKE ? OR lastName LIKE ? LIMIT 10").all(q, q, q));
});

// 5. EXPORTS
app.get('/api/admin/export/csv', (req, res) => {
    const data = db.prepare("SELECT * FROM guests WHERE attended = 1").all();
    const csv = new Parser().parse(data);
    res.header('Content-Type', 'text/csv').attachment('registrations.csv').send(csv);
});

app.get('/api/admin/registrations', (req, res) => {
    res.json(db.prepare("SELECT * FROM guests").all());
});

const PORT = 5000;
server.listen(PORT, '0.0.0.0', () => console.log(`🚀 Backend Live on Port ${PORT}`));
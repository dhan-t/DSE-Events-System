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

// --- 2. DATABASE SETUP (Must come before prepare statements) ---
const db = new Database(path.join(__dirname, 'eventfie.db'));

// Create table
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
    photo TEXT,
    signature TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_guest_search ON guests(id, lastName, firstName);
`);

// --- 3. MIDDLEWARE ---
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Global Logger
app.use((req, res, next) => {
    console.log(`🌐 [${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
    next();
});

const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
const upload = multer({ dest: 'uploads/' });

// --- 4. API ROUTES ---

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

// Diagnostic Route
app.get('/api/admin/registrations', (req, res) => {
    const rows = db.prepare("SELECT * FROM guests LIMIT 100").all();
    res.json(rows);
});

// Upload Route (Fixed Logic)
app.post('/api/admin/upload-masterlist', upload.single('file'), (req, res) => {
    console.log("📥 CSV Upload Start...");
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const results = [];
    const filePath = req.file.path;

    fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => {
            // Remove hidden characters from keys
            const clean = {};
            Object.keys(data).forEach(key => {
                const cleanKey = key.trim().replace(/^\uFEFF/, '');
                clean[cleanKey] = data[key];
            });
            results.push(clean);
        })
        .on('end', () => {
            console.log(`📖 Parsed ${results.length} rows.`);

            if (results.length > 0) {
                // Clear the table
                db.prepare("DELETE FROM guests").run();

                const insert = db.prepare(`
                    INSERT OR IGNORE INTO guests (id, firstName, lastName, dept, clientId) 
                    VALUES (?, ?, ?, ?, ?)
                `);

                const insertMany = db.transaction((guests) => {
                    let count = 0;
                    for (const g of guests) {
                        // Extract values by column order as a ultimate fallback
                        const vals = Object.values(g);
                        
                        // Use the EmployeeID header OR the 1st column found
                        const id = (g["EmployeeID"] || vals[0] || '').toString().trim();
                        const fname = (g["firstname"] || vals[1] || '').toString().trim();
                        const lname = (g["lastname"] || vals[2] || '').toString().trim();
                        const dept = (g["department"] || vals[3] || '').toString().trim();
                        const cid = (g["ClientID"] || vals[4] || '').toString().trim();

                        if (!id) {
                            console.log("⚠️ Skipping row: No ID found.");
                            continue;
                        }

                        console.log(`✍️ Inserting: [${id}] ${fname} ${lname}`);
                        insert.run(id, fname, lname, dept, cid);
                        count++;
                    }
                    return count;
                });

                try {
                    const total = insertMany(results);
                    console.log(`✅ DATABASE UPDATED: ${total} rows saved.`);
                    res.json({ success: true, count: total });
                } catch (err) {
                    console.error("❌ Transaction Failed:", err);
                    res.status(500).json({ error: "Transaction failed" });
                }
            }
            
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        });
});

// Register Action
app.post('/api/register', (req, res) => {
    const { id, isProxy, photo, signature } = req.body;
    
    try {
        const stmt = db.prepare(`
            UPDATE guests SET attended = 1, regTime = ?, isProxy = ?, photo = ?, signature = ?
            WHERE id = ?
        `);
        
        const info = stmt.run(new Date().toISOString(), isProxy ? 1 : 0, photo, signature, id);

        if (info.changes > 0) {
            // 📢 Fetch the updated user to send the full data to the Admin
            const updatedUser = db.prepare("SELECT * FROM guests WHERE id = ?").get(id);
            
            // Shout it out to all connected Admin dashboards
            io.emit('new_registration', updatedUser); 
            
            console.log(`✅ Socket Emitted: ${updatedUser.firstName} registered.`);
            res.json({ success: true });
        } else {
            res.status(404).json({ error: "User not found" });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Registration failed" });
    }
});

app.post('/api/register', (req, res) => {
    const { id, isProxy, photo, signature } = req.body;
    
    try {
        const stmt = db.prepare(`
            UPDATE guests SET attended = 1, regTime = ?, isProxy = ?, photo = ?, signature = ?
            WHERE id = ?
        `);
        
        const info = stmt.run(new Date().toISOString(), isProxy ? 1 : 0, photo, signature, id);

        if (info.changes > 0) {
            // 📢 Fetch the updated user to send the full data to the Admin
            const updatedUser = db.prepare("SELECT * FROM guests WHERE id = ?").get(id);
            
            // Shout it out to all connected Admin dashboards
            io.emit('new_registration', updatedUser); 
            
            console.log(`✅ Socket Emitted: ${updatedUser.firstName} registered.`);
            res.json({ success: true });
        } else {
            res.status(404).json({ error: "User not found" });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Registration failed" });
    }
});



// --- 5. START SERVER ---
const PORT = 5000;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`
  🚀 EVENTFIE BACKEND ONLINE
  -------------------------------------------
  IP Access: http://${Object.values(require('os').networkInterfaces()).flat().find(i => i.family === 'IPv4' && !i.internal).address}:${PORT}
  -------------------------------------------
  `);
});
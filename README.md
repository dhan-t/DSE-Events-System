# DSE Events Registration System

**Version:** 1.0.0 | **Architecture:** Enterprise Relational Mode (Local Network)

---

## 📋 Project Overview

The DSE Events Registration System is a highly concurrent, offline-first desktop application designed to handle large-scale corporate event registrations (up to 5,000+ attendees).

Built to operate entirely independently of the internet, it utilizes a **Master/Node architecture** over a Local Area Network (LAN). A single **Admin Master** laptop acts as the central database and WebSocket server, while multiple **Helper Terminals** connect to it to process attendee registrations simultaneously, preventing data duplication and ensuring real-time synchronization across all devices.

---

## ✨ Key Features

- **Master/Node Local Networking** — Run a central Express/SQLite backend on one laptop, allowing lightweight terminal connections via Wi-Fi router.

- **Dynamic Excel Integration** — Upload `.xlsx` master lists as the single source of truth. The system automatically reads, parses, and validates guests against this list.

- **Multi-Sheet Rerun Engine** — Run multi-phase events (e.g., Morning Session, Afternoon Session). The system preserves historical attendance logs across different sessions without deleting the master guest list.

- **Hardware Integration** — Natively captures attendee photos via USB/Integrated Webcams and captures digital signatures via hardware tablets/touchscreens.

- **Proxy & Representative Claims** — Built-in logic to handle authorized representatives claiming attendance for others.

- **Real-Time Dashboard** — Live WebSocket syncing updates the Admin dashboard with registration counts, active workstations, and system uptime instantly.

- **Automated PDF Reporting** — One-click generation of beautifully formatted PDF reports, complete with pie charts and detailed data tables of event metrics.

- **Material 3 Dynamic Theming** — System-wide CSS variable engine allowing admins to swap between custom color palettes (e.g., Corporate Sage, Dusty Rose) and Light/Dark modes in real-time.

- **Kiosk Mode Security** — Helper terminals run in full-screen Kiosk mode to prevent volunteer operators from accessing the underlying operating system.

---

## 🛠 Tech Stack & Dependencies

### Desktop Framework

- **Electron** — Shell wrapper for desktop deployment.
- **Electron Builder** — For packaging into Windows `.exe` installers (NSIS target).
- **Electron IPC** — Used for main-to-renderer process communication (specifically for forcing OS-level window compositor repaints).

### Frontend (Client)

- **Core** — React 19, Vite, React Router DOM.
- **Styling** — TailwindCSS v4, Custom Material 3 CSS Variable Engine.
- **Icons & Charts** — Lucide-React, Recharts.
- **Hardware/Inputs** — react-webcam, react-signature-canvas.
- **State & Networking** — socket.io-client, standard fetch API.

### Backend (Server)

- **Core** — Node.js, Express.js.
- **Database** — better-sqlite3 (Synchronous, file-based SQL to prevent race conditions during high-volume concurrent registrations).
- **Networking** — socket.io (Real-time events), cors.
- **File Handling** — multer (Uploads), fs (Native file system access).
- **Data Processing** — xlsx (Excel parsing and generation), jspdf & jspdf-autotable (PDF report generation).
- **Security** — bcryptjs (Admin password hashing).

---

## 💻 Technical Requirements

### Hardware Requirements

- **Admin Master Laptop** — Windows 10/11, Minimum 8GB RAM, i5 Processor (or equivalent).
- **Helper Terminals** — Any Windows laptop capable of running an Electron `.exe` or a modern web browser.
- **Networking** — A standard Wi-Fi router (No internet connection required. The router simply assigns local IP addresses to the laptops).

### Development Requirements

- **Node.js** — Strictly v22.x (LTS) or v20.x (LTS). ⚠️ **Note:** Do not use experimental Node v25+, as it lacks pre-built binaries for better-sqlite3 and will cause C++ compilation errors.
- **Package Manager** — npm.

---

## 📂 System Architecture & Data Storage

To ensure the Electron `.asar` bundle remains lightweight and updates don't wipe out event data, the application reads and writes all dynamic data to the host machine's OS Documents folder.

**Data Root Path:** `C:\Users\[Username]\Documents\DSE EVENTS SYSTEM\`

```
DSE EVENTS SYSTEM/
├── dsees.db              # Core SQLite database
├── events/               # Sub-folders for every event (photos, signatures, Excel backups)
└── uploads/              # Temporary staging area for Multer file uploads
```

---

## 🚀 Build & Installation Instructions

### 1. Development Setup

```bash
# Clone the repository
git clone [repository-url]
cd EVENTFIE

# Install Client Dependencies
cd client
npm install

# Install Server/Electron Dependencies
cd ../server
npm install
```

### 2. Building the Application

Because the frontend is served by the backend Express server, you must build the React app and place it in the server folder before packaging Electron.

```bash
# Step 1: Build the React Frontend
cd client
npm run build

# Step 2: Move 'dist' to Server
# Copy the generated 'dist' folder from /client and paste it into /server

# Step 3: Package the Executables
cd ../server

# Build the Admin Master App
npm run build:admin

# Build the Helper Terminal App
npm run build:helper
```

Executables will be generated inside `server/dist-bin/`.

---

## 🔌 Running the System (Production Flow)

1. **Network Setup** — Connect the Admin Laptop and all Helper Laptops to the same Wi-Fi router.

2. **Boot Master** — Open `DSE Admin Master.exe` on the main laptop. This boots the Express Server, SQLite DB, and Socket.io instances.

3. **Boot Terminals** — Open `DSE Event Helper.exe` on the volunteer laptops.

4. **Connect** — On the helper laptops, input the IP Address of the Admin laptop (e.g., `192.168.1.15`). The terminal will lock into Kiosk mode and wait for the Admin to activate the event.

5. **Start Event** — The Admin uploads the Excel list, customizes the theme, and clicks "Start Event." All helper terminals will instantly unlock and begin accepting registrations.

---

## 👤 About the Author & Architecture

**Dhan Tamparong** _Computer Science | National University - Manila_

DSE Events System was architected and developed from the ground up as a robust, offline-first solution during a technical internship at DSE (BSP) Credit Cooperative. The system was engineered specifically to solve the logistical and network-isolation challenges of large-scale corporate event registrations with limited helpers.

**Let's Connect / Technical Inquiries:**

- **LinkedIn:** linkedin.com/in/dhan-t
- **GitHub:** github.com/dhan-t
- **Email:** dhantamparong@outlook.com

---

## 📝 License

See LICENSE file for details.

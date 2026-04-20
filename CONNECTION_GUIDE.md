# EVENTFIE Multi-Machine Connection Guide

## Architecture Overview

EVENTFIE now uses **React Router** to provide separate entry points for Master (Admin) and Slave (Volunteer) machines:

```
http://localhost:5173/          → Landing Page (Choose Mode)
http://localhost:5173/admin     → Admin Dashboard (Master Control)
http://localhost:5173/register  → Registration Terminal (Volunteer/Slave)
```

## Connection Instructions

### 1. Master Admin Setup (The Control Machine)

**URL:** `http://localhost:5173/admin`

**Steps:**

1. Open the URL in a Chrome browser
2. Click "Admin Master" on the landing page
3. Upload the Excel masterlist with event details
4. You'll enter the "Waiting" state showing connected machines
5. Click "Start Event" when ready

**Environment Variables (Optional):**

- Currently uses `localhost:5000` for backend
- For network deployment, update to your server IP in:
  - Admin.jsx, Register.jsx, Machine.jsx

### 2. Slave Volunteer Setup (Connected Terminals)

**URL:** `http://{MASTER_SERVER_IP}:5173/register`

**Steps:**

1. Get the connection URL from the Master admin
2. Open in a Chrome browser on the volunteer terminal
3. The terminal automatically registers itself with a unique Station ID
4. You'll see the "Waiting for Event" lobby
5. Once admin starts the event, you'll automatically switch to the registration form
6. Register guests with photos and signatures

**Station ID Format:**

```
WS-1234   (Randomly generated when volunteer connects)
```

### 3. From Different Networks

**For Slave Machines on Different Computers:**

Replace `localhost` with the Master server's IP address:

```bash
# Example: Master server is at 192.168.1.100
Master:  http://192.168.1.100:5173/admin
Slave:   http://192.168.1.100:5173/register
```

**Backend Connection:**

- The application automatically connects to `http://localhost:5000` for backend
- For network deployment, edit connection endpoints in these files:
  - `src/pages/Admin.jsx` → `http://localhost:5000`
  - `src/pages/Register.jsx` → `http://localhost:5000`
  - `src/components/registration/UserSearch.jsx` → `http://localhost:5000`

## Deployment Checklist

- [ ] Backend running: `node server/index.js` (defaults to port 5000)
- [ ] Frontend running: `npm run build && npm preview` or `npm run dev` (defaults to port 5173)
- [ ] For multi-machine setup: Update backend IP in all component files
- [ ] Test with multiple browsers/machines accessing `/register`
- [ ] Verify machines appear in Admin "Connected Machines" list
- [ ] Test "Start Event" broadcasts to all volunteer machines

## Architecture Details

### Socket Events (Real-time Communication)

```javascript
// Master → Slaves (Broadcast)
status_change; // Event state changed (empty → waiting → active → ended)
update_machines; // Machine list updated

// Slave → Master (Emit)
register_machine; // Volunteer terminal registers with stationId

// Bi-directional
new_registration; // When a guest is registered, update admin dashboard
```

### Event State Machine

```
empty  → [Admin uploads masterlist]
         ↓
waiting → [Machines register and wait]
         ↓ [Admin clicks Start]
active → [Volunteers register guests]
         ↓ [Admin clicks End]
ended  → [All machines locked, summary shown]
```

## Troubleshooting

**Machines not connecting:**

- Check backend is running: `node server/index.js` should show port 5000
- Verify frontend is running and accessible
- Check Network → Console for socket connection errors
- Ensure IPs match between all components

**Admin page keeps resetting:**

- This should NOT happen with the Mount Sync Pattern
- Check browser console for errors
- Verify `/api/admin/current-state` endpoint is responding

**Search not working:**

- Verify masterlist was uploaded successfully
- Check `/api/guests/search?q=test` in browser
- Confirm backend database has guest entries

## Next Steps

1. ✅ Test single machine (localhost)
2. ✅ Test with multiple browsers on same machine
3. ✅ Test with machines on same network
4. ✅ Update IPs for production deployment
5. ✅ Generate PDF reports (future feature)
6. ✅ Build custom .bat launcher scripts for Chrome with flags

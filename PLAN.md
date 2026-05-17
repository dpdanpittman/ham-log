# Ham Radio Logbook - Implementation Plan

## Overview
A self-hosted ham radio logbook web application with React frontend, Express backend, and SQLite database.

## Tech Stack
- **Frontend**: React with Vite, TailwindCSS
- **Backend**: Express.js with Node.js
- **Database**: SQLite with better-sqlite3
- **Auth**: JWT-based password authentication
- **Deployment**: Docker + Caddy reverse proxy

## Database Schema

### Users Table
- id, username, password_hash, callsign, grid_square, created_at

### QSOs Table (Contacts)
- id, user_id
- date (YYYY-MM-DD)
- time_utc (HH:MM)
- frequency (MHz)
- band (160m, 80m, 40m, 20m, 15m, 10m, etc.)
- mode (SSB, CW, FT8, FT4, RTTY, AM, FM, etc.)
- callsign (station contacted)
- rst_sent, rst_received
- name, qth (location)
- grid_square
- power (watts)
- notes
- qsl_sent, qsl_received (status)
- contest_name, contest_exchange
- created_at, updated_at

### Settings Table
- id, user_id, key, value

## Features

### Core Features
1. **QSO Logging**
   - Quick-entry form with auto-fill (band from frequency, UTC time)
   - Table view with sorting/filtering
   - Edit and delete contacts
   - Duplicate detection

2. **Authentication**
   - Single-user password protection
   - JWT tokens with refresh
   - First-run setup wizard

### Advanced Features
3. **ADIF Import/Export**
   - Import from .adi/.adif files
   - Export entire log or filtered selection
   - Standard ADIF 3.1.x format

4. **Statistics Dashboard**
   - Total QSOs, unique callsigns, countries
   - QSOs by band, mode, time
   - Charts and graphs (recharts)

5. **Map Visualization**
   - World map showing contacted locations
   - Grid square overlay
   - Clickable markers with QSO details

6. **Award Tracking**
   - DXCC (countries worked)
   - WAS (Worked All States)
   - Grid square progress
   - Custom award definitions

## Project Structure
```
ham-log/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── utils/
│   │   └── App.jsx
│   └── package.json
├── server/                 # Express backend
│   ├── src/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── db/
│   │   └── index.js
│   └── package.json
├── docker-compose.yml
├── Dockerfile
└── README.md
```

## Implementation Order
1. Project scaffolding and dependencies
2. Database setup and migrations
3. Authentication system
4. Basic QSO CRUD operations
5. ADIF import/export
6. Statistics dashboard
7. Map visualization
8. Award tracking
9. Docker deployment config

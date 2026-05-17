# Ham Log

A self-hosted amateur radio logbook web application.

## Features

- **QSO Logging**: Full logging with date, time, frequency, band, mode, callsign, RST, location, and notes
- **ADIF Import/Export**: Standard ADIF 3.1.4 format support
- **Statistics Dashboard**: Charts and analytics for your contacts
- **Map Visualization**: See your contacts on a world map by grid square
- **Award Tracking**: DXCC and WAS progress tracking
- **Password Protection**: Secure single-user authentication

## Production Setup with PM2

1. Install dependencies:
   ```bash
   cd /workspace/ham-log
   npm run install:all
   ```

2. Build the frontend:
   ```bash
   npm run build
   ```

3. Set environment variables (optional):
   ```bash
   export JWT_SECRET=your-secure-random-string
   ```

4. Start with PM2:
   ```bash
   pm2 start ecosystem.config.cjs
   ```

5. Save PM2 process list (to restart on reboot):
   ```bash
   pm2 save
   ```

6. Access at http://localhost:3105

### PM2 Commands

```bash
# View status
pm2 status

# View logs
pm2 logs hamlog

# Restart
pm2 restart hamlog

# Stop
pm2 stop hamlog

# Delete from PM2
pm2 delete hamlog
```

## Development Setup

1. Install dependencies:
   ```bash
   npm run install:all
   ```

2. Start development servers:
   ```bash
   npm run dev
   ```

3. Access the app at http://localhost:3106

## Quick Start with Docker

1. Clone the repository
2. Create a `.env` file with your JWT secret:
   ```
   JWT_SECRET=your-secure-random-string
   ```
3. Run with Docker Compose:
   ```bash
   docker-compose up -d
   ```
4. Access at http://localhost:3105

## Caddy Configuration

For production with Caddy reverse proxy:

```
hamlog.yourdomain.com {
    reverse_proxy localhost:3105
}
```

## Tech Stack

- **Frontend**: React, Vite, TailwindCSS, Recharts, Leaflet
- **Backend**: Express.js, Node.js
- **Database**: SQLite (better-sqlite3)
- **Auth**: JWT-based authentication

## ADIF Support

Supports standard ADIF fields including:
- QSO_DATE, TIME_ON
- FREQ, BAND, MODE
- CALL, RST_SENT, RST_RCVD
- NAME, QTH, GRIDSQUARE
- COUNTRY, DXCC, STATE
- TX_PWR, COMMENT
- QSL_SENT, QSL_RCVD
- CONTEST_ID

## License

MIT

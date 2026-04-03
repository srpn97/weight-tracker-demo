# weight-tracker-demo

A plug-and-play iMessage weight tracking bot + live dashboard, built on [imessage-bot](https://github.com/srpn97/imessage-bot).

Group members log their weight by sending `/w` commands in an iMessage group chat. The bot picks it up, stores it in Supabase, and a React dashboard shows the leaderboard and progress charts — updated in real time.

**[View live demo →](https://weight-tracker-demo.netlify.app)**
*(Running with fake data. See [seed-demo.ts](scripts/seed-demo.ts) to generate your own.)*

---

## How it works

```
iMessage group chat
       │
       │  members send:  /w 75.5
       │                 /w 166 lbs
       │                 /w last 5
       ▼
  daemon.ts  (polls chat.db every 10s via imessage-bot)
       │
       │  parses /w commands
       ▼
  Supabase (PostgreSQL)
       │
       │  Postgres Changes (real-time)
       ▼
  React Dashboard  (Netlify)
```

---

## Requirements

- **macOS** — reads `~/Library/Messages/chat.db` locally
- **Node.js 18+**
- **Supabase account** — free tier is fine ([supabase.com](https://supabase.com))
- **Full Disk Access** for Terminal — see below

---

## ⚠️ Full Disk Access — Required

Without this, Node.js cannot read `chat.db` and the daemon won't start.

1. Open **System Settings → Privacy & Security → Full Disk Access**
2. Click **+** and add **Terminal.app** (`/Applications/Utilities/Terminal.app`)
3. Make sure the toggle is **on**
4. Fully quit and reopen Terminal

**Verify it worked:**
```bash
sqlite3 ~/Library/Messages/chat.db ".tables"
```
- If you see table names → it's working
- If you see `unable to open database file` → it wasn't granted. Remove Terminal from the list, re-add it, then restart your Mac.

> Running from VS Code or another IDE? Grant Full Disk Access to that app instead of Terminal.

---

## Setup

### 1. Clone and install

```bash
git clone https://github.com/srpn97/weight-tracker-demo.git
cd weight-tracker-demo
npm install
```

### 2. Create your Supabase project

1. Go to [supabase.com](https://supabase.com) → New project
2. Once created, go to **Settings → API**
3. Copy:
   - **Project URL** (e.g. `https://abcxyz.supabase.co`)
   - **service_role** key (secret — backend only, never expose publicly)
   - **anon** key (safe to use in frontend)

### 3. Configure environment variables

```bash
# Backend daemon
cp .env.example .env
```

Edit `.env`:
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

```bash
# Web dashboard
cp web/.env.example web/.env
```

Edit `web/.env`:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Create the database table

```bash
npm run migrate
```

If the automatic migration fails (the `exec_sql` RPC may not be available on all Supabase plans), the script will print the SQL for you to run manually in the [Supabase SQL editor](https://supabase.com/dashboard/project/_/sql).

### 5. Find your iMessage chat GUID

```bash
npm run find-chats
```

This lists all your iMessage chats sorted by most recent activity, with participant phone numbers so you can identify which is which. Copy the GUID of the group chat you want to track.

> **Group chat names**: macOS only stores a name in `chat.db` if you've explicitly named the group in Messages.app. Otherwise it shows as "no name set". The participant phone numbers help you identify it.

### 6. Configure the bot

```bash
cp config.example.json config.json
```

Edit `config.json`:
```json
{
  "chatGuid": "any;+;chat123456789",
  "pollIntervalMs": 10000,
  "participants": [
    { "senderId": "Me", "name": "Alice" },
    { "senderId": "+15551234567", "name": "Bob" },
    { "senderId": "+15559876543", "name": "Carol" }
  ]
}
```

- `chatGuid` — from `npm run find-chats`
- `pollIntervalMs` — how often to check for new messages (default: 10 seconds)
- `participants` — maps phone numbers to display names in the dashboard. `senderId: "Me"` is always your own number.

### 7. Start the bot

```bash
npm run daemon
```

You should see:
```
⚖️  Weight Tracker Daemon started
   Chat  : any;+;chat123456789
   State : ~/.imessage-bot-abc123.json
   Poll  : every 10s
   Participants: Alice, Bob, Carol

✨ Listening for /w commands...
```

### 8. Start the dashboard (optional)

```bash
npm run dev:web
```

Open [http://localhost:5173](http://localhost:5173).

---

## Bot commands

Send these in the iMessage group chat:

| Command | What it does |
|---|---|
| `/w 75.5` | Log 75.5 kg |
| `/w 166 lbs` | Log 166 lbs (auto-converted to kg) |
| `/w 75.5 last 5` | Log weight + reply with last 5 entries |
| `/w last 5` | Show last 5 entries (no log) |
| `/w show` | Show last 5 entries (no log) |
| `/w all` | Show full history (no log) |

The bot also accepts `/weight` as an alias for `/w`.

---

## Seeding demo data

To populate the dashboard with fake data for testing or a public demo:

```bash
npm run seed
```

This generates 5 fake participants (Alex, Jordan, Morgan, Taylor, Casey) with 12 weeks of realistic weight loss data. Safe to run multiple times — clears existing demo data before re-seeding.

---

## Deploying the dashboard

The dashboard is a static React app that reads from Supabase. Deploy anywhere that serves static files.

### Netlify (recommended)

1. Push this repo to GitHub
2. Go to [app.netlify.com](https://app.netlify.com) → Add site → Import from Git
3. Build settings are pre-configured in [netlify.toml](netlify.toml):
   - Base directory: `web`
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Add environment variables in Netlify → Site settings → Environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

### Manual build

```bash
npm run build:web
# output is in web/dist/ — serve it with any static file server
```

---

## Running the daemon permanently (launchd)

To keep the bot running in the background and survive reboots, register it as a macOS launchd agent.

Create `~/Library/LaunchAgents/com.weight-tracker.daemon.plist`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>com.weight-tracker.daemon</string>
  <key>ProgramArguments</key>
  <array>
    <string>/usr/local/bin/node</string>
    <string>--import</string>
    <string>tsx/esm</string>
    <string>/absolute/path/to/weight-tracker-demo/src/daemon.ts</string>
  </array>
  <key>WorkingDirectory</key>
  <string>/absolute/path/to/weight-tracker-demo</string>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
  <key>StandardOutPath</key>
  <string>/tmp/weight-tracker.log</string>
  <key>StandardErrorPath</key>
  <string>/tmp/weight-tracker.err</string>
</dict>
</plist>
```

Replace `/absolute/path/to/weight-tracker-demo` with the real path (e.g. `/Users/yourname/Documents/Projects/weight-tracker-demo`).

```bash
# Load and start
launchctl load ~/Library/LaunchAgents/com.weight-tracker.daemon.plist
launchctl start com.weight-tracker.daemon

# Check logs
tail -f /tmp/weight-tracker.log

# Stop
launchctl stop com.weight-tracker.daemon
launchctl unload ~/Library/LaunchAgents/com.weight-tracker.daemon.plist
```

---

## Project structure

```
weight-tracker-demo/
├── config.example.json     ← bot config template (copy → config.json)
├── .env.example            ← backend env template (copy → .env)
├── src/
│   ├── daemon.ts           ← the bot (reads config.json, uses imessage-bot)
│   └── supabase.ts         ← Supabase write client
├── scripts/
│   ├── migrate.ts          ← creates the weights table
│   └── seed-demo.ts        ← inserts fake data for demo/testing
├── web/
│   ├── .env.example        ← frontend env template (copy → web/.env)
│   └── src/
│       ├── App.tsx          ← main dashboard component
│       ├── supabase.ts      ← Supabase read client (anon key)
│       ├── types.ts         ← TypeScript interfaces
│       ├── utils/
│       │   └── transformData.ts  ← raw weights → dashboard stats
│       └── components/
│           ├── Header.tsx
│           ├── ProgressChart.tsx
│           ├── Leaderboard.tsx
│           ├── WeeklyHighlights.tsx
│           └── PersonCard.tsx
└── netlify.toml            ← Netlify deploy config
```

---

## Built with

- [imessage-bot](https://www.npmjs.com/package/imessage-bot) — iMessage polling and reply engine
- [Supabase](https://supabase.com) — PostgreSQL database + real-time subscriptions
- [React](https://react.dev) + [Vite](https://vitejs.dev) — dashboard frontend
- [Recharts](https://recharts.org) — progress charts
- [Tailwind CSS](https://tailwindcss.com) + [Framer Motion](https://www.framer.com/motion/) — styling and animations
- [Netlify](https://netlify.com) — dashboard hosting

---

## License

MIT

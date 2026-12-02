# DueMate

Smart Personal Task, Calendar, Notes and Reminder Management System built with JavaScript (React, Vite, Tailwind CSS, Express.js, MongoDB).

## Project Structure

```text
DueMate/
├── client/          # React + Vite frontend (port 5173)
│   ├── public/
│   └── src/
│       ├── components/  # Layout (Sidebar, Navbar, Layout) & UI primitives
│       ├── context/     # ThemeContext (dark/light), AuthContext
│       ├── features/    # Feature modules
│       ├── hooks/       # Custom hooks
│       ├── pages/       # Route pages
│       ├── services/    # API services
│       └── utils/       # Helpers
└── server/          # Node.js + Express + Mongoose backend (port 5000)
    ├── uploads/     # Local file uploads (gitignored)
    └── src/
        ├── config/      # Env loader and MongoDB connection
        ├── controllers/ # HTTP request handlers
        ├── events/      # Domain event bus & listeners/
        ├── jobs/        # Scheduled cron jobs
        ├── middleware/  # Error handler, 404 handler, auth, validation
        ├── models/      # Mongoose schemas
        ├── routes/      # Express routers
        ├── services/    # Business logic services
        └── utils/       # Logger and helpers
```

## Prerequisites

- Node.js >= 18
- MongoDB running locally (`mongodb://localhost:27017/duemate`) or a MongoDB Atlas URI

## Environment Setup

1. Backend env (`server/.env`):
   ```bash
   cp server/.env.example server/.env
   ```
   Update `JWT_SECRET` and `MONGODB_URI` if needed.

2. Frontend env (`client/.env`):
   ```bash
   cp client/.env.example client/.env
   ```

## Running the App (Development)

Open two terminals from the `e:\DueMate` root:

1. **Start the backend server (port 5000):**
   ```bash
   cd server
   npm run dev
   ```
   Verify health check: `http://localhost:5000/api/health`

2. **Start the frontend dev server (port 5173):**
   ```bash
   cd client
   npm run dev
   ```
   Open in browser: `http://localhost:5173`

## Production Build (Client)

```bash
cd client
npm run build
npm run preview
```

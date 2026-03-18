# CivicTrack

A simple MERN stack web app for citizens to report city issues (road damage, drainage, etc.) and for admins to track and resolve them.

## Features

- **User (Citizen)**: Register, login, report issues with image + map location, track status
- **Admin**: View all issues, update status (pending → in progress → resolved), add notes
- **Real-time sync**: When admin marks an issue resolved, it updates in the user's dashboard

## Tech Stack

- **M**ongoDB - Database
- **E**xpress - Backend API
- **R**eact - Frontend (Vite)
- **N**ode.js - Server

## Setup

### Prerequisites

- Node.js 18+
- MongoDB (local or MongoDB Atlas)

### 1. Install dependencies

```bash
npm run install-all
```

### 2. Start MongoDB

Make sure MongoDB is running locally on `mongodb://127.0.0.1:27017` or set `MONGO_URI` in `.env`.

### 3. Run the app

```bash
npm run dev
```

- Backend: http://localhost:5000
- Frontend: http://localhost:3000

### 4. Create accounts

- Open http://localhost:3000/register
- Register as **Citizen** to report issues
- Register as **Administrator** to manage issues (select "Administrator" in the dropdown)

## Project Structure

```
track/
├── server/           # Express backend
│   ├── index.js      # Entry point
│   ├── config/       # DB connection
│   ├── models/       # User, Issue
│   ├── routes/      # auth, issues, users
│   ├── middleware/  # JWT auth
│   └── uploads/      # Uploaded images
├── client/           # React frontend
│   └── src/
│       ├── pages/    # Login, Register, UserDashboard, AdminDashboard
│       ├── components/
│       ├── context/  # AuthContext
│       └── api/      # API helpers
└── package.json
```

## Interview Q&A (Quick Reference)

**Q: How does authentication work?**  
A: JWT tokens. On login/register, server returns a token. Frontend stores it in localStorage and sends it in `Authorization: Bearer <token>` header. Middleware `protect` verifies the token and attaches the user to `req.user`.

**Q: How do you differentiate user vs admin?**  
A: Each user has a `role` field (`user` or `admin`). The `adminOnly` middleware checks `req.user.role === 'admin'` before allowing admin routes.

**Q: How does issue status sync to users?**  
A: Both dashboards fetch issues from the same API (`GET /api/issues`). User sees only their issues; admin sees all. When admin updates status via `PUT /api/issues/:id`, the next time the user loads their dashboard, they get the updated data.

**Q: How is image upload handled?**  
A: Multer middleware on the backend. Frontend sends `FormData` with the image file. Multer saves to `server/uploads/` and we store the path in the Issue document.

**Q: What is the map library?**  
A: Leaflet with OpenStreetMap tiles. User clicks on the map or drags the marker to set location. Lat/lng are sent to the backend.

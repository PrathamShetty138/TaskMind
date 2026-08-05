# TaskMind — Intelligent Task Scheduler

An AI-powered task management application that auto-schedules your tasks within your working hours, tracks productivity analytics, and sends smart deadline reminders.

---

## Features

- **AI Scheduling** — Automatically slots pending tasks into your working hours based on priority and deadline
- **Task Manager** — Create, edit, filter, and track tasks with priorities, categories, tags, and estimated durations
- **Dashboard** — Overview of stats, upcoming tasks, and your daily schedule
- **Analytics** — Productivity charts, completion trends, task distribution, and performance metrics
- **Smart Alerts** — Email reminders for upcoming and overdue deadlines via Gmail SMTP
- **User Profiles** — Avatar upload, bio, job title, social links, timezone
- **Settings** — Configurable working hours, buffer time between tasks, notification preferences, theme
- **Global Search** — Keyboard-shortcut-driven search across all tasks (`Ctrl+K`)
- **Keyboard Shortcuts** — Full shortcut system with a help overlay (`?`)
- **Dark Theme** — Deep navy UI with animated backgrounds
- **Offline Mode** — Falls back to in-memory storage if MongoDB is unreachable (data resets on restart)

---

## Tech Stack

### Frontend
| Package | Purpose |
|---|---|
| React 18 | UI framework |
| React Router v6 | Client-side routing |
| Axios | HTTP client |
| Recharts | Analytics charts |
| Framer Motion | Animations and transitions |
| Lucide React | Icons |
| React Hot Toast | Toast notifications |
| date-fns | Date formatting utilities |

### Backend
| Package | Purpose |
|---|---|
| Node.js + Express | REST API server |
| MongoDB + Mongoose | Database and ODM |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT authentication |
| Nodemailer | Email delivery (Gmail SMTP) |
| Multer | Avatar file uploads |
| dotenv | Environment variable management |

---

## Project Structure

```
Intelligent-Task-Scheduler/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection with auto-reconnect
│   ├── controllers/
│   │   ├── authController.js      # Register, login, profile, settings, avatar
│   │   └── taskController.js      # Task CRUD (user-scoped)
│   ├── middleware/
│   │   ├── auth.js                # JWT verification middleware
│   │   └── upload.js              # Multer avatar upload config
│   ├── models/
│   │   ├── User.js                # User schema with settings and profile
│   │   └── Task.js                # Task schema with scheduling fields
│   ├── routes/
│   │   ├── authRoutes.js          # /api/auth/*
│   │   └── taskRoutes.js          # /api/tasks/*
│   ├── services/
│   │   ├── emailService.js        # Welcome and reminder emails
│   │   ├── memoryDB.js            # In-memory DB fallback
│   │   └── schedulerService.js    # AI scheduling algorithm
│   ├── uploads/avatars/           # Uploaded avatar images
│   ├── .env                       # Environment variables (not committed)
│   ├── .env.example               # Template for env setup
│   ├── server.js                  # Express app entry point
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── analytics/         # Chart components
    │   │   ├── common/            # Modal, GlobalSearch, Logo, Shortcuts
    │   │   ├── dashboard/         # StatsCards, UpcomingTasks, ScheduleOverview
    │   │   ├── layout/            # Navbar
    │   │   └── tasks/             # TaskList, TaskForm, TaskFilters, TaskFormModal
    │   ├── context/
    │   │   ├── AuthContext.js     # Auth state and API calls
    │   │   ├── TaskContext.js     # Task state and API calls
    │   │   └── ThemeContext.js    # Theme state
    │   ├── hooks/
    │   │   └── useKeyboardShortcuts.js
    │   ├── pages/
    │   │   ├── Dashboard.js
    │   │   ├── TaskManager.js
    │   │   ├── Analytics.js
    │   │   ├── Settings.js
    │   │   ├── Profile.js
    │   │   ├── Login.js / Login.css
    │   │   └── LandingPage.js
    │   ├── styles/
    │   │   └── themes.css
    │   ├── App.js
    │   └── App.css
    └── package.json
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- npm v9+
- A MongoDB Atlas account (free tier works fine)
- A Gmail account with an App Password for email features

---

### 1. Clone the repository

```bash
git clone https://github.com/your-username/intelligent-task-scheduler.git
cd intelligent-task-scheduler
```

---

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/taskscheduler?retryWrites=true&w=majority

PORT=5000

JWT_SECRET=your-strong-random-secret-here

EMAIL_USER=your-gmail@gmail.com
EMAIL_PASS=your-gmail-app-password
```

> **Note:** Use a Gmail App Password, not your regular Gmail password.  
> Google account → Security → 2-Step Verification → App Passwords

Start the backend:

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The API will be available at `http://localhost:5000`.

---

### 3. Frontend setup

```bash
cd frontend
npm install
npm start
```

The app will open at `http://localhost:3000`. API requests proxy to `http://localhost:5000` automatically.

---

## API Endpoints

### Auth — `/api/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/register` | No | Create a new account |
| POST | `/login` | No | Sign in, returns JWT |
| POST | `/forgot-password` | No | Send password reset email |
| POST | `/reset-password` | No | Reset with token |
| GET | `/profile` | Yes | Get user profile |
| PUT | `/profile` | Yes | Update name and profile fields |
| GET | `/settings` | Yes | Get user settings |
| PUT | `/settings` | Yes | Update working hours, theme, etc. |
| POST | `/avatar` | Yes | Upload profile picture |
| DELETE | `/avatar` | Yes | Remove profile picture |

### Tasks — `/api/tasks`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | Yes | Get all tasks for the current user |
| POST | `/` | Yes | Create a new task |
| PUT | `/:id` | Yes | Update a task |
| DELETE | `/:id` | Yes | Delete a task |
| POST | `/reschedule` | Yes | Run AI scheduler on pending tasks |

---

## Task Fields

| Field | Type | Values |
|---|---|---|
| `title` | String | Required, max 200 chars |
| `description` | String | Optional, max 1000 chars |
| `priority` | Number | `1` High, `2` Medium, `3` Low |
| `deadline` | Date | Required |
| `estimatedDuration` | Number | Minutes, 15–480 |
| `status` | String | `PENDING`, `IN_PROGRESS`, `COMPLETED`, `MISSED`, `CANCELLED` |
| `category` | String | `WORK`, `PERSONAL`, `URGENT`, `MEETING`, `LEARNING`, `OTHER` |
| `tags` | Array | String array |

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + K` | Open global search |
| `?` | Toggle keyboard shortcuts help |
| `Esc` | Close any open modal |

---

## Offline Mode

If MongoDB is unreachable at startup, the server falls back to an in-memory store automatically. All features work in this mode, but **data is lost when the server restarts**. The console will log:

```
⚠️  Running in offline (in-memory) mode — data will reset on restart
```

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `MONGO_URI` | Yes | MongoDB Atlas connection string |
| `PORT` | No | Server port (default: `5000`) |
| `JWT_SECRET` | Yes | Secret for signing JWTs — use a long random string |
| `EMAIL_USER` | No | Gmail address for sending emails |
| `EMAIL_PASS` | No | Gmail App Password |

---

## License

MIT

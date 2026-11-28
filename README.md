# CIS 3339 Homework 1 – Student Management System

A full-stack student, course, and enrollment manager built with **Vue 3 (Composition API)**, **Vue Router**, **Pinia**, **Express 5**, and **MongoDB** (via Mongoose).

## Required Software

| Software | Version |
| --- | --- |
| Node.js (includes npm) | 20.19 or newer (22 LTS recommended) |
| MongoDB Community Edition | 6.0 or newer, running locally on port 27017 |
| A modern browser | Chrome, Edge, Firefox, or Safari |

## Environment Variables

These are already set in the committed `.env` file in the project root:

| Variable | Value | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/cis3339_homework1` | Local MongoDB connection string (no credentials) |
| `PORT` | `3000` | Port the Express server listens on |

The database, collections, and indexes are created **automatically** the first time the server starts. No setup, seeding, or migration step is needed.

## Start MongoDB Community Edition

MongoDB must be running before you start the app.

- **Windows:** MongoDB is usually installed as a service that starts automatically. To start it manually, open PowerShell **as Administrator** and run `net start MongoDB`. You can also open *Services* and start **MongoDB Server**.
- **macOS (Homebrew):** `brew services start mongodb-community`
- **Linux (systemd):** `sudo systemctl start mongod`

## Install, Build, and Run

Run these commands from the project root (the folder containing this README):

```bash
npm install      # installs frontend and backend dependencies (npm workspaces)
npm run build    # builds the Vue app into frontend/dist
npm start        # starts Express, which serves the API and the built Vue app
```

Then open **http://localhost:3000** in your browser.

To stop the server, press `Ctrl + C`.

### Optional: Development Mode (hot reload)

Use two terminals:

```bash
npm run dev:backend    # Express API on http://localhost:3000 (restarts on changes)
npm run dev:frontend   # Vite dev server on http://localhost:5173 (proxies /api to port 3000)
```

## Project Structure

```
HW1/
├── .env                      # MongoDB connection string (committed, no secrets)
├── package.json              # root scripts: install / build / start
├── backend/
│   ├── server.js             # Express app: API routes, serves frontend/dist, SPA fallback
│   ├── models/               # Mongoose schemas: Student, Course, Enrollment
│   ├── routes/               # REST endpoints for students, courses, enrollments
│   ├── middleware/           # JSON error handler
│   └── utils/                # input cleaning helpers
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.js           # creates the app, installs Pinia + Router
        ├── App.vue           # layout: nav + <RouterView>
        ├── router/           # Vue Router routes
        ├── stores/           # Pinia stores: students, courses, enrollments
        ├── api/              # fetch wrapper for the REST API
        ├── composables/      # useStatus() for success/error messages
        ├── utils/            # client-side validation
        ├── components/       # reusable forms, tables, status messages
        └── views/            # StudentsView, CoursesView, EnrollmentsView, NotFoundView
```

## Pages

| URL | Features |
| --- | --- |
| `/students` | Search students by name (partial, case-insensitive), show all, add a student, delete a student |
| `/courses` | Add a course, list all courses, delete a course |
| `/enrollments` | Enroll a selected student in a selected course; select a course and list its students |

## REST API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/students?name=jo` | List students (optionally filtered by name) |
| POST | `/api/students` | Add a student `{ name, studentId, phone, zip }` |
| DELETE | `/api/students/:studentId` | Delete a student and their enrollments |
| GET | `/api/courses` | List all courses |
| POST | `/api/courses` | Add a course `{ courseId, name }` |
| DELETE | `/api/courses/:courseId` | Delete a course and its enrollments |
| GET | `/api/enrollments?courseId=CIS%203339` | List students enrolled in a course |
| POST | `/api/enrollments` | Enroll a student `{ studentId, courseId }` |

Status codes: `200` OK, `201` created, `400` validation error, `404` not found, `409` duplicate, `503` database unavailable, `500` unexpected error. All responses are JSON.

## Data Rules

- Student IDs and course IDs are unique (enforced by unique MongoDB indexes and checked before insert).
- Course IDs are normalized (`cis   3339` → `CIS 3339`) so the same course can't be added twice with different spacing or case.
- An enrollment can only reference an existing student and an existing course, and a student can be enrolled in a course only once (unique compound index).
- Deleting a student or a course also deletes all of its enrollments.

## Troubleshooting

- **"Could not connect to MongoDB"** – start MongoDB (see above) and check that `MONGODB_URI` in `.env` is correct.
- **Blank page or "frontend has not been built"** – run `npm run build`, then restart with `npm start`.
- **Port 3000 already in use** – stop the other process (for example, the old starter server) or change `PORT` in `.env`.

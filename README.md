# CIS 3339 Homework 1 — Student Management System

A full-stack Student Management System built with **Vue 3 (Composition API)**, **Vue Router**, **Pinia**, **Express 5**, and **MongoDB** (via Mongoose).

It lets you manage students, courses, and enrollments. Enrollments always point to real students and courses, and deleting a student or a course removes their enrollments too.

> The original assignment instructions are in [`ASSIGNMENT.md`](ASSIGNMENT.md).

---

## Quick start

With MongoDB Community Edition running locally, run these from the **project root**:

```bash
npm install
npm run build
npm start
```

Then open **http://localhost:3000**

You don't need any database setup, seed data, or migration step. The app creates the `cis3339_homework1` database, its collections, and its indexes automatically when it starts.

---

## Required software

| Software | Version | Notes |
|---|---|---|
| [Node.js](https://nodejs.org/) | 20.19+ or 22.12+ (developed on 22.19) | npm comes with Node.js |
| [MongoDB Community Edition](https://www.mongodb.com/try/download/community) | 7.0 or newer | Must be running locally on the default port `27017` |
| A modern web browser | Chrome, Edge, Firefox, or Safari | |

MongoDB Compass (optional) is useful for looking at the stored data.

---

## Environment variables

The backend reads its configuration from **`backend/.env`**, which is committed to this repository:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

| Variable | Purpose | Value used |
|---|---|---|
| `MONGODB_URI` | Connection string for the local MongoDB server and database name | `mongodb://127.0.0.1:27017/cis3339_homework1` |
| `PORT` | Port the Express server listens on | `3000` |

The `.env` file has no passwords or cloud credentials. It only points to a local MongoDB server.

---

## Starting MongoDB Community Edition

**Windows** (installed with the MSI as a service; it starts automatically at boot). To check or start it, use PowerShell:

```powershell
Get-Service MongoDB          # Status should be "Running"
Start-Service MongoDB        # if it is stopped (run PowerShell as Administrator)
```

**macOS** (Homebrew):

```bash
brew services start mongodb-community
```

**Linux** (systemd):

```bash
sudo systemctl start mongod
```

---

## Install, build, and run

All commands run from the **project root** folder.

### 1. Install dependencies

```bash
npm install
```

This installs the root project, then automatically installs `backend/` and `frontend/` (through the root `postinstall` script).

### 2. Build the production frontend

```bash
npm run build
```

Vite compiles the Vue app into `frontend/dist/`.

### 3. Start the server

```bash
npm start
```

Expected output:

```
Connected to MongoDB (cis3339_homework1)
MongoDB collections and indexes are ready
Server is running on http://localhost:3000
```

### 4. Open the application

**http://localhost:3000**

Express serves both the REST API (`/api/...`) and the built Vue app. Refreshing any page (for example `/courses`) works and does not return a 404.

---

## Development mode (optional)

For hot-reloading while editing code, use two terminals:

```bash
npm run dev:backend     # Express API on http://localhost:3000 (restarts on file changes)
npm run dev:frontend    # Vite dev server on http://localhost:5173 (proxies /api to port 3000)
```

Then open http://localhost:5173

---

## Features

### Students (`/students`)
- Add a student (name, student ID, phone, ZIP code) with field validation
- Prevent duplicate student IDs (checked in the browser and enforced by a unique index in MongoDB)
- Search by name (partial, case-insensitive) or exact student ID
- List all students
- Delete a student (with confirmation); the student's enrollments are also removed

### Courses (`/courses`)
- Add a course (course ID and name) with validation; course IDs are normalized (`cis  3339` becomes `CIS 3339`)
- Prevent duplicate course IDs
- List all courses, with a quick filter
- Delete a course (with confirmation); all of its enrollments are also removed
- "Roster" button links straight to that course's enrollment roster

### Enrollments (`/enrollments`)
- Pick an existing student and an existing course from dropdowns filled from the backend
- Enroll the student; duplicate enrollments are rejected
- Pick a course to list every student enrolled in it (the selection is saved in the URL, so it survives a refresh)

### Interface
- Consistent layout and navigation, responsive from phone to desktop
- Accessible labels, keyboard-friendly confirmation dialogs, screen-reader announcements
- Clear loading, success, error, validation, and empty states on every view

---

## Project structure

```
cis3339-homework1/
├── package.json              # Root scripts: install / build / start for the whole app
├── scripts/npm-in.js         # Cross-platform helper that runs npm inside backend/ or frontend/
├── backend/
│   ├── .env                  # MONGODB_URI and PORT (committed on purpose)
│   ├── server.js             # Loads .env, connects to MongoDB, starts Express
│   └── src/
│       ├── app.js            # Express app: API routes + serves frontend/dist
│       ├── config/db.js      # Mongoose connection; creates collections and indexes on startup
│       ├── middleware/errorHandler.js
│       ├── models/           # Student, Course, Enrollment schemas
│       └── routes/           # students.js, courses.js, enrollments.js
└── frontend/
    ├── index.html
    ├── vite.config.js        # Dev proxy for /api, build output to dist/
    └── src/
        ├── main.js           # Creates the app with Pinia and Vue Router
        ├── App.vue           # Layout shell
        ├── api/client.js     # fetch wrapper with consistent error handling
        ├── router/index.js   # Routes, history mode, 404 page
        ├── stores/           # Pinia setup stores: students, courses, enrollments, notifications
        ├── components/       # Reusable components (forms, tables, dialog, status messages)
        └── views/            # StudentsView, CoursesView, EnrollmentsView, NotFoundView
```

---

## Data model (MongoDB)

| Collection | Fields | Rules |
|---|---|---|
| `students` | `name`, `studentId`, `phone`, `zip` | All required. `studentId` is unique and digits only. `zip` is 5 digits (or ZIP+4). |
| `courses` | `courseId`, `courseName` | Both required. `courseId` is unique and stored in uppercase (e.g. `CIS 3339`). |
| `enrollments` | `student` (ObjectId → students), `course` (ObjectId → courses) | Compound unique index on `{ student, course }` prevents duplicates. |

**Referential integrity**
- An enrollment can only be created if the student and the course both exist (otherwise `404`).
- `DELETE /api/students/:studentId` removes that student's enrollments, then the student.
- `DELETE /api/courses/:courseId` removes that course's enrollments, then the course.

---

## REST API

Base URL: `http://localhost:3000/api`

| Method | Endpoint | Description | Success | Errors |
|---|---|---|---|---|
| GET | `/health` | Server health check | 200 | — |
| GET | `/students?search=term` | List all students, or search by name / ID | 200 | |
| GET | `/students/:studentId` | Get one student | 200 | 404 |
| GET | `/students/:studentId/courses` | Courses a student is enrolled in | 200 | 404 |
| POST | `/students` | Add a student `{ name, studentId, phone, zip }` | 201 | 400, 409 |
| DELETE | `/students/:studentId` | Delete a student and their enrollments | 200 | 404 |
| GET | `/courses` | List all courses | 200 | |
| GET | `/courses/:courseId` | Get one course | 200 | 404 |
| GET | `/courses/:courseId/students` | Roster: students enrolled in a course | 200 | 404 |
| POST | `/courses` | Add a course `{ courseId, courseName }` | 201 | 400, 409 |
| DELETE | `/courses/:courseId` | Delete a course and its enrollments | 200 | 404 |
| GET | `/enrollments` | List all enrollments (with student and course details) | 200 | |
| POST | `/enrollments` | Enroll `{ studentId, courseId }` | 201 | 400, 404, 409 |
| DELETE | `/enrollments/:id` | Remove one enrollment | 200 | 400, 404 |

Every response is JSON. Errors look like `{ "error": "message" }`. If MongoDB is unreachable, API calls return `503`.

Course IDs contain a space, so encode it in URLs: `/api/courses/CIS%203339`.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `Could not connect to MongoDB at mongodb://127.0.0.1:27017/...` | MongoDB isn't running. Start it (see *Starting MongoDB* above) and run `npm start` again. |
| Browser shows "The frontend has not been built yet" | Run `npm run build` from the project root, then refresh. |
| `EADDRINUSE: address already in use :::3000` | Another server is already using port 3000. Stop it (Ctrl+C in its terminal) and try again. |
| A dependency is missing | Run `npm install` from the project root (it installs both `backend/` and `frontend/`). |

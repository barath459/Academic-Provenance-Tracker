# Academic Data Provenance Tracker

Full-stack MERN application for managing and tracking academic records with complete audit trail (provenance) of all modifications.

## Tech Stack

- **Frontend:** React (Vite), React Router, Axios, Context API, Tailwind CSS, Recharts
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JWT, bcryptjs
- **Roles:** Administrator, Teaching Staff, Support Staff, Management (no student login)

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

## Setup

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
# Edit .env: set MONGODB_URI and JWT_SECRET
npm run dev
```

Server runs at `http://localhost:5000`.

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

Client runs at `http://localhost:3000` and proxies `/api` to the backend.

### 3. First Admin User

Create an admin user (run from `server` directory after MongoDB is running):

```bash
cd server
node scripts/seedAdmin.js
```

Default admin: **admin@example.com** / **admin123**. Alternatively, use the Role Management page after logging in as admin to create users.

## Environment Variables

### Server (`server/.env`)

| Variable     | Description                | Example                          |
|-------------|----------------------------|----------------------------------|
| NODE_ENV    | Environment                | development / production         |
| PORT        | Server port                | 5000                             |
| MONGODB_URI | MongoDB connection string  | mongodb://localhost:27017/academic-provenance |
| JWT_SECRET  | Secret for JWT             | long-random-string               |
| JWT_EXPIRE  | Token expiry               | 7d                               |

### Client

Optional: `VITE_API_URL` for API base (default uses Vite proxy to `/api` → backend).

## API Endpoints

| Method | Endpoint                  | Access        | Description           |
|--------|---------------------------|---------------|-----------------------|
| POST   | /api/auth/login           | Public        | Login                 |
| POST   | /api/users/create         | Admin         | Register user         |
| GET    | /api/users                | Admin         | List users            |
| GET    | /api/students             | All roles     | List students (paginated, search, filter) |
| GET    | /api/students/:id         | All roles     | Get student           |
| POST   | /api/students             | Admin         | Create student        |
| PUT    | /api/students/:id         | Admin, Staff  | Update student        |
| DELETE | /api/students/:id         | Admin         | Delete student        |
| GET    | /api/provenance/:studentId| Admin, Mgmt   | Audit log for student |
| GET    | /api/reports/attendance   | All roles     | Attendance summary    |
| GET    | /api/reports/cgpa         | All roles     | CGPA summary          |
| GET    | /api/reports/department   | All roles     | Department analytics  |
| GET    | /api/notifications        | Authenticated | System notifications  |

## Features

- **Authentication:** JWT, role-based middleware, protected routes
- **Student CRUD:** Admin creates/deletes; Staff/Admin update academic data (attendance, internal marks); CGPA auto-calculated
- **Provenance:** Every change logs field, old/new value, user, timestamp; viewable by Admin and Management
- **Reports:** Attendance and CGPA summaries; department-wise analytics; dashboard charts
- **Notifications:** System notifications on dashboard
- **UI:** Role-based nav and actions; pagination, search, department filter on student list

## Docker (Optional)

From project root:

```bash
docker-compose up -d
```

- Backend: port 5000
- Frontend: port 3000 (dev server) or build and serve static
- MongoDB: port 27017 (internal)

See `docker-compose.yml` and adjust env files as needed.

## Folder Structure

```
PBL_project/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── app.js
│   └── server.js
├── docker-compose.yml
└── README.md
```

## License

MIT.

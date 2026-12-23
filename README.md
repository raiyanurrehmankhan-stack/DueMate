# DueMate

A web app that helps students keep assignments, study tasks and deadlines in one place.

## Features

**Student**
- Register and sign in
- Add, view, edit and delete tasks
- Mark tasks Done or Pending
- Priority levels, due dates and subject labels
- Overdue and due-today indicators
- Search, filter and sort
- Dashboard summary, Today and Upcoming lists
- Month calendar

**Admin**
- Overview of students and tasks
- Search students
- Activate or deactivate accounts
- View a student's tasks (read-only)

## Tech stack
- **Frontend:** React, Vite, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript
- **Database:** Supabase (Postgres)
- **Authentication:** JWT and bcrypt

## Project structure
```
DueMate/
├── frontend/
└── backend/
```

Each folder has its own README: [frontend](frontend/README.md) and [backend](backend/README.md).

## Getting started

You need Node.js 22.22 or newer and a Supabase project.

```bash
git clone https://github.com/raiyanurrehmankhan-stack/DueMate.git
cd DueMate
```

### Backend
Create `backend/.env` (`backend/.env.example` explains each value):
```
PORT=4000
DATABASE_URL=your_supabase_session_pooler_connection_string
JWT_SECRET=at_least_32_random_characters
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Then run:
```bash
cd backend
npm install
npm run db:setup     # creates the tables
npm run seed:admin   # creates the first admin
npm run dev
```

### Frontend
Create `frontend/.env`:
```
VITE_API_URL=http://localhost:4000
```

In a second terminal, from the project root:
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Deployment
See [backend/docs/deployment.md](backend/docs/deployment.md) for putting DueMate online with Render.

## Author
Raiyan Ur Rehman Khan

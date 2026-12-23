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
- **Database:** MongoDB Atlas (Mongoose)
- **Authentication:** JWT and bcrypt

## Project structure
```
DueMate/
├── frontend/
└── backend/
```

## Getting started

You need Node.js (a current LTS version) and a MongoDB Atlas cluster.

```bash
git clone https://github.com/raiyanurrehmankhan-stack/DueMate.git
cd DueMate
```

### Backend
Create `backend/.env`:
```
PORT=5000
MONGODB_URI=your_connection_string
JWT_SECRET=a_long_random_string
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Then run:
```bash
cd backend
npm install
npm run seed   # creates the first admin
npm run dev
```

### Frontend
Create `frontend/.env`:
```
VITE_API_URL=http://localhost:5000
```

In a second terminal, from the project root:
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Author
Raiyan Ur Rehman Khan

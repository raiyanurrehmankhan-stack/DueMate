# API reference

Requests and responses are JSON. Signed-in requests need the header `Authorization: Bearer <token>`.

| Method | Address | Who | Success |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Everyone | 201 `{ token, user }` |
| POST | `/api/auth/login` | Everyone | 200 `{ token, user }` |
| GET | `/api/auth/me` | Signed in | 200 user |
| GET | `/api/tasks` | Student | 200 list of own tasks |
| POST | `/api/tasks` | Student | 201 task |
| GET | `/api/tasks/:id` | Student, own task | 200 task |
| PUT | `/api/tasks/:id` | Student, own task | 200 task |
| DELETE | `/api/tasks/:id` | Student, own task | 200 `{ message }` |
| GET | `/api/admin/overview` | Admin | 200 counts |
| GET | `/api/admin/students?search=` | Admin | 200 list of students |
| PATCH | `/api/admin/students/:id/status` | Admin | 200 student |
| GET | `/api/admin/students/:id/tasks` | Admin | 200 `{ student, tasks }` |
| GET | `/api/health` | Everyone | 200 `{ status: "ok" }` |

## What to send

- **Register:** `name` (up to 80 characters), `email`, `password` (at least 8 characters, at most 72 bytes).
- **Login:** `email`, `password`.
- **Task:** `title` (up to 120), `subject` (up to 60) and `dueDate` (YYYY-MM-DD) are required. `description`
  (up to 2000), `priority` (Low, Medium, High) and `status` (Pending, Done) are optional.
- **Changing a task:** any of the same fields. Fields left out keep their value, so `{ "status": "Done" }` is enough.
- **Student status:** `{ "active": true }` or `{ "active": false }`.

## What comes back

- **User or student:** `id`, `name`, `email`, `role`, `active`, `createdAt`.
- **Task:** `id`, `studentId`, `title`, `description`, `subject`, `priority`, `dueDate`, `status`, `createdAt`, `updatedAt`.
- **Overview:** `totalStudents`, `activeStudents`, `totalTasks`, `overdueTasks`. A task is overdue when it is
  Pending and its due date is before today in Pakistan (Asia/Karachi).

## Errors

Every error is `{ "message": "..." }`, with a message that can be shown to the user.

| Code | Meaning |
| --- | --- |
| 400 | Something sent is missing or not valid |
| 401 | Not signed in, session expired, or wrong email or password |
| 403 | Wrong role, or the account is deactivated |
| 404 | Not found, including another student's task |
| 409 | The email is already registered |
| 429 | Too many attempts |
| 500 | A problem on the server |

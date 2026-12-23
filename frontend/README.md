# DueMate frontend

DueMate helps students keep assignments, study tasks and deadlines in one place.
This folder is the frontend only. There is no backend yet: data is saved in the browser's localStorage.

Built with React (Vite), TypeScript, Tailwind CSS, React Router and Lucide icons.

## Run it

You need Node.js 22.22 or newer.

```bash
npm install
npm run dev
```

Then open the address it prints, normally http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | TypeScript check and production build into `dist/` |
| `npm run preview` | Serves the production build |
| `npm run typecheck` | TypeScript check only |
| `npm run lint` | ESLint |
| `npm run test:e2e` | Playwright tests, on desktop and mobile sizes |

Before the first test run on a new computer, install the test browser with `npx playwright install chromium`.

## Sign-in is a demo

The sign-in screen offers "Continue as Student" (with a choice of sample student) and "Continue as Admin".
There is no password and **no real security**: anyone can choose any role. It stands in until the backend
adds real authentication. All of it lives in `services/authService.ts`, which is the only file to replace.

## Pages

| Address | Who | Page |
| --- | --- | --- |
| `/login` | Everyone | Sign in |
| `/` | Student | Dashboard: counts, Today, Upcoming |
| `/tasks` | Student | Task list with search, filters and sort |
| `/calendar` | Student | Month calendar |
| `/admin` | Admin | Overview |
| `/admin/students` | Admin | Student list, activate and deactivate |
| `/admin/students/:id` | Admin | One student's tasks, read-only |

## Folders

| Folder | Contents |
| --- | --- |
| `components/` | Reusable interface parts |
| `pages/` | One component per route |
| `layouts/` | Page frame and navigation for each role |
| `hooks/` | Shared React hooks and contexts |
| `services/` | All data access, and the sample data |
| `utils/` | Date and task rules, without React |
| `types/` | Shared TypeScript types |
| `styles/`, `assets/` | Tailwind theme and the site icon |
| `e2e/` | Playwright tests |

## Connecting a backend

Pages never touch localStorage. They call the async functions in `services/taskService.ts`,
`studentService.ts` and `authService.ts`. Replace the bodies of those functions with API requests and keep
their signatures. The server must then enforce ownership, roles and deactivated accounts itself.

## How it behaves

- A task is overdue when it is Pending and its due date is before today, in local time.
- Today and Upcoming list pending tasks only. Upcoming covers the seven days after today.
- Sorting by due date or priority puts finished tasks last. "Newest" uses creation time alone.
- Sample tasks are created on first run, with due dates relative to that day. To start again, clear the
  site's data in the browser.
- When hosting the built site, send unknown paths to `index.html` so that addresses like `/tasks` load directly.

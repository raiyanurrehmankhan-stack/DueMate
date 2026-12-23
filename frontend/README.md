# DueMate frontend

DueMate helps students keep assignments, study tasks and deadlines in one place.
This folder is the frontend. It gets all its data from the API in [`backend/`](../backend/README.md).

Built with React (Vite), TypeScript, Tailwind CSS, React Router and Lucide icons.

## Run it

You need Node.js 22.22 or newer. Start the API first, by following [its README](../backend/README.md).

```bash
npm install
npm run dev
```

Then open the address it prints, normally http://localhost:5173.

The API is expected at http://localhost:4000. To use another address, copy `.env.example` to `.env` and set
`VITE_API_URL`, then restart or rebuild. The address is built into the site, so it is not a place for secrets.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | TypeScript check and production build into `dist/` |
| `npm run preview` | Serves the production build |
| `npm run typecheck` | TypeScript check only |
| `npm run lint` | ESLint |
| `npm run test:e2e` | Playwright tests, on desktop and mobile sizes |

The browser tests start the real API with throwaway databases, so run `npm install` in `backend/` too.
They never touch your real database. Before the first run on a new computer, install the test browser with
`npx playwright install chromium`.

## Signing in

Students create an account at `/register`. Admins are created on the server with `npm run seed:admin`.
After signing in, the browser keeps a token in localStorage and sends it with each request. The server decides
who the token belongs to and what they may do. An expired session returns to the sign-in page with a message.

## Pages

| Address | Who | Page |
| --- | --- | --- |
| `/login` | Everyone | Sign in |
| `/register` | Everyone | Create a student account |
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
| `services/` | All API requests |
| `utils/` | Date and task rules, without React |
| `types/` | Shared TypeScript types |
| `styles/`, `assets/` | Tailwind theme and the site icon |
| `e2e/` | Playwright tests and their sample data |

## How it behaves

- A task is overdue when it is Pending and its due date is before today, in local time.
- Today and Upcoming list pending tasks only. Upcoming covers the seven days after today.
- Sorting by due date or priority puts finished tasks last. "Newest" uses creation time alone.
- The admin overview is the exception: the server counts overdue tasks by the date in Pakistan.
- Search, filters, sorting, the calendar and the dashboard counts are worked out in the browser.
- When hosting the built site, send unknown paths to `index.html` so that addresses like `/tasks` load directly.

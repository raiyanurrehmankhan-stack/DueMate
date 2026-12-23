# Putting DueMate online with Render

Nothing deploys by itself. [`render.yaml`](../../render.yaml) describes two services, and you start them.

| Service | What it is |
| --- | --- |
| `duemate-api` | The backend, checked at `/api/health` |
| `duemate-web` | The built frontend |

## Steps

1. From your computer, run `npm run db:setup` and `npm run seed:admin` in `backend/`, with `.env` filled in.
2. In Render, choose **New > Blueprint** and pick this repository.
3. Enter the values Render asks for. You do not know the two addresses yet, so enter `https://example.invalid` for
   both. Never guess: if a name is taken, that address belongs to someone else, who would receive your users'
   passwords.
4. When both services exist, copy their real addresses from Render into `CLIENT_URL` (on `duemate-api`) and
   `VITE_API_URL` (on `duemate-web`), then redeploy both.
5. Open `/api/health` on the API. It should show `{"status":"ok"}`. Then sign in on the website.

## Environment variables

| Name | Service | Value |
| --- | --- | --- |
| `DATABASE_URL` | API | Secret. Supabase's **Session pooler** connection string |
| `JWT_SECRET` | API | Secret. Render generates it |
| `JWT_EXPIRES_IN` | API | `1d` |
| `CLIENT_URL` | API | The website's address |
| `TRUST_PROXY_HOPS` | API | `3` |
| `VITE_API_URL` | Website | The API's address |

Do not add `ADMIN_EMAIL` or `ADMIN_PASSWORD` to Render. Only the seed script uses them.

## A separate database login for the server

The deployed server uses its own login, `duemate_app`, which can only reach DueMate's two tables. To make one, run
[`db/app-role.sql`](../db/app-role.sql) in Supabase's SQL editor and give it a password there. In the Session pooler
address, use the name `duemate_app.<project id>` in place of `postgres.<project id>`.

## Good to know

- Render needs a payment method on the account, even for free services.
- Use the Session pooler address. Supabase's direct address needs IPv6 on most plans.
- On free plans, the API sleeps when unused, so the first request can take about a minute. A free Supabase
  project also pauses when unused, and may need waking in its dashboard.
- `TRUST_PROXY_HOPS` tells the rate limits which address is the visitor's. Tests on the live service in December 2026
  showed that 3 is right for Render: with 1, visitors were mixed together, and with 4, a visitor could fake their address.
- The number in Supabase's pooler address, such as `aws-2-us-east-1`, differs between projects. A wrong one gives
  "tenant/user not found". Copy the address from Supabase's **Connect** window.

# DueMate backend

The API behind DueMate. Built with Node.js, Express and TypeScript on a Supabase (Postgres) database, with JWT
sign-in and bcrypt password hashes.

## Set it up

You need Node.js 22.22 or newer and a Supabase project.

1. Install the packages:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill it in. The comments in the file say where each value comes from.
   `.env` holds secrets: never commit it or share its contents.

3. Create the tables. This is safe to repeat, and only touches a schema named `duemate`:

   ```bash
   npm run db:setup
   ```

4. Create the admin account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. You can then clear both values:

   ```bash
   npm run seed:admin
   ```

5. Start the API at http://localhost:4000:

   ```bash
   npm run dev
   ```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server that restarts on changes |
| `npm run build` | Compiles to `dist/` |
| `npm start` | Runs the compiled server |
| `npm test` | Automated tests |
| `npm run typecheck`, `npm run lint` | TypeScript and ESLint checks |

## Tests

The tests use a throwaway Postgres in memory, never the database in `.env`. To run them on a Postgres server
instead, set `TEST_DATABASE_URL`. Its database name must contain "test", because its data is erased.

## Folders

| Folder | Contents |
| --- | --- |
| `src/routes/` | Which address runs what, and who may use it |
| `src/controllers/` | Read a request and send the response |
| `src/services/` | Sign-in rules and the admin overview |
| `src/models/` | All other database queries |
| `src/validators/` | Checks on everything a client sends |
| `src/middleware/` | Sign-in and role checks, rate limits, errors |
| `src/config/`, `src/utils/` | Settings, database connection, small helpers |
| `src/scripts/` | Database setup and the admin account |
| `db/schema.sql` | The tables |
| `certs/` | Supabase's public certificate, used to verify the database server |
| `docs/` | [API reference](docs/api.md) and [deployment](docs/deployment.md) |

## Security

- The user's role and status are read from the database on every request. A token holds only a user id.
- Every task query includes the signed-in student's id. Another student's task gives a 404.
- Input is validated, unknown fields are dropped, and values never become part of the SQL text.
- The tables are outside Supabase's public API and have row level security on with no policies.
- Failed sign-ins are limited to 20 per address in 15 minutes, and registrations to 40 per address in an hour.
  Counts are kept in memory, so they restart with the server and are not shared between several servers.
- Signing out removes the token from the browser. A copied token would work until it expires, unless the
  account is deactivated.

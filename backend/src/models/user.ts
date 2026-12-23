import type { Database } from '../config/database.js'

export type Role = 'student' | 'admin'

/** What the API returns. The password hash is deliberately not part of it. */
export interface User {
  id: string
  name: string
  email: string
  role: Role
  active: boolean
  createdAt: Date
}

const COLUMNS = `id, name, email, role, active, created_at as "createdAt"`

interface NewUser {
  name: string
  email: string
  passwordHash: string
  role: Role
}

export const userModel = {
  /** Returns null if the email is already registered. */
  async create(db: Database, { name, email, passwordHash, role }: NewUser): Promise<User | null> {
    const [user] = await db.query<User>(
      `insert into duemate.users (name, email, password_hash, role)
       values ($1, $2, $3, $4)
       on conflict (email) do nothing
       returning ${COLUMNS}`,
      [name, email, passwordHash, role],
    )
    return user ?? null
  },

  async findById(db: Database, id: string): Promise<User | null> {
    const [user] = await db.query<User>(`select ${COLUMNS} from duemate.users where id = $1`, [id])
    return user ?? null
  },

  /** For signing in only: the one query that reads a password hash. */
  async findForLogin(db: Database, email: string): Promise<{ user: User; passwordHash: string } | null> {
    const [row] = await db.query<User & { passwordHash: string }>(
      `select ${COLUMNS}, password_hash as "passwordHash" from duemate.users where email = $1`,
      [email],
    )
    if (!row) return null
    const { passwordHash, ...user } = row
    return { user, passwordHash }
  },

  async findStudent(db: Database, id: string): Promise<User | null> {
    const [student] = await db.query<User>(
      `select ${COLUMNS} from duemate.users where id = $1 and role = 'student'`,
      [id],
    )
    return student ?? null
  },

  /** Students whose name or email contains the text. An empty search matches everyone. */
  searchStudents(db: Database, search: string): Promise<User[]> {
    return db.query<User>(
      `select ${COLUMNS} from duemate.users
       where role = 'student'
         and (strpos(lower(name), lower($1)) > 0 or strpos(email, lower($1)) > 0)
       order by lower(name), created_at`,
      [search],
    )
  },

  async setStudentActive(db: Database, id: string, active: boolean): Promise<User | null> {
    const [student] = await db.query<User>(
      `update duemate.users set active = $2 where id = $1 and role = 'student' returning ${COLUMNS}`,
      [id, active],
    )
    return student ?? null
  },
}

import type { Database } from '../config/database.js'

export interface Overview {
  totalStudents: number
  activeStudents: number
  totalTasks: number
  overdueTasks: number
}

/** `today` is a YYYY-MM-DD date. A task is overdue if it is Pending and was due before then. */
export async function getOverview(db: Database, today: string): Promise<Overview> {
  const [overview] = await db.query<Overview>(
    `select
       (select count(*)::int from duemate.users where role = 'student') as "totalStudents",
       (select count(*)::int from duemate.users where role = 'student' and active) as "activeStudents",
       (select count(*)::int from duemate.tasks) as "totalTasks",
       (select count(*)::int from duemate.tasks
         where status = 'Pending' and due_date < $1::date) as "overdueTasks"`,
    [today],
  )
  if (!overview) throw new Error('The overview query returned nothing.')
  return overview
}

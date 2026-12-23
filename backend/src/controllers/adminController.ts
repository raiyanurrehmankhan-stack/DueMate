import type { Request, RequestHandler } from 'express'
import type { Database } from '../config/database.js'
import { taskModel } from '../models/task.js'
import { userModel } from '../models/user.js'
import { getOverview } from '../services/adminService.js'
import { HttpError } from '../utils/httpError.js'
import { studentSearchSchema, studentStatusSchema } from '../validators/schemas.js'
import { validate, validateId } from '../validators/validate.js'

const NOT_FOUND = 'This student does not exist.'
const studentId = (req: Request) => validateId(req.params.id, NOT_FOUND)

export function adminController(db: Database, today: () => string) {
  const overview: RequestHandler = async (_req, res) => {
    res.json(await getOverview(db, today()))
  }

  const listStudents: RequestHandler = async (req, res) => {
    const { search } = validate(studentSearchSchema, req.query)
    res.json(await userModel.searchStudents(db, search))
  }

  const setStatus: RequestHandler = async (req, res) => {
    const id = studentId(req)
    const { active } = validate(studentStatusSchema, req.body)
    const student = await userModel.setStudentActive(db, id, active)
    if (!student) throw new HttpError(404, NOT_FOUND)
    res.json(student)
  }

  const studentTasks: RequestHandler = async (req, res) => {
    const student = await userModel.findStudent(db, studentId(req))
    if (!student) throw new HttpError(404, NOT_FOUND)
    res.json({ student, tasks: await taskModel.listForStudent(db, student.id) })
  }

  return { overview, listStudents, setStatus, studentTasks }
}

import type { Request, RequestHandler } from 'express'
import type { Database } from '../config/database.js'
import { currentUser } from '../middleware/auth.js'
import { taskModel } from '../models/task.js'
import { HttpError } from '../utils/httpError.js'
import { createTaskSchema, updateTaskSchema } from '../validators/schemas.js'
import { validate, validateId } from '../validators/validate.js'

/** Also used for another student's task, so the reply does not reveal that it exists. */
const NOT_FOUND = 'This task does not exist.'
const taskId = (req: Request) => validateId(req.params.id, NOT_FOUND)

export function taskController(db: Database) {
  const list: RequestHandler = async (req, res) => {
    res.json(await taskModel.listForStudent(db, currentUser(req).id))
  }

  const create: RequestHandler = async (req, res) => {
    const input = validate(createTaskSchema, req.body)
    res.status(201).json(await taskModel.create(db, currentUser(req).id, input))
  }

  const get: RequestHandler = async (req, res) => {
    const task = await taskModel.find(db, currentUser(req).id, taskId(req))
    if (!task) throw new HttpError(404, NOT_FOUND)
    res.json(task)
  }

  const update: RequestHandler = async (req, res) => {
    const id = taskId(req)
    const input = validate(updateTaskSchema, req.body)
    const task = await taskModel.update(db, currentUser(req).id, id, input)
    if (!task) throw new HttpError(404, NOT_FOUND)
    res.json(task)
  }

  const remove: RequestHandler = async (req, res) => {
    const removed = await taskModel.remove(db, currentUser(req).id, taskId(req))
    if (!removed) throw new HttpError(404, NOT_FOUND)
    res.json({ message: 'Task deleted.' })
  }

  return { list, create, get, update, remove }
}

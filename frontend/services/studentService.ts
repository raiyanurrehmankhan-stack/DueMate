import type { Student } from '../types'
import { createSampleStudents } from './sampleData'
import { readCollection, ServiceError, simulateRequest, writeValue } from './storage'

const KEY = 'students'
const readAll = () => readCollection(KEY, createSampleStudents)

export const studentService = {
  async list(): Promise<Student[]> {
    await simulateRequest()
    return readAll()
  },

  async get(id: string): Promise<Student | null> {
    await simulateRequest()
    return readAll().find((student) => student.id === id) ?? null
  },

  async setActive(id: string, active: boolean): Promise<Student> {
    await simulateRequest()
    const students = readAll()
    const index = students.findIndex((student) => student.id === id)
    if (index === -1) throw new ServiceError('This student no longer exists.')
    students[index] = { ...students[index], active }
    writeValue(KEY, students)
    return students[index]
  },
}

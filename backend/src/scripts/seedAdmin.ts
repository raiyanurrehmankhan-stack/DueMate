import { connectDatabase } from '../config/database.js'
import { readAdminEnv } from '../config/env.js'
import { userModel } from '../models/user.js'
import { hashPassword } from '../utils/passwords.js'
import { adminSeedSchema } from '../validators/schemas.js'
import { validate } from '../validators/validate.js'

/** Creates the admin account. It never changes an account that already exists. */
async function main() {
  const env = readAdminEnv()
  const { email, password } = validate(adminSeedSchema, {
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD,
  })
  const db = connectDatabase(env)
  try {
    const passwordHash = await hashPassword(password)
    const admin = await userModel.create(db, { name: 'Admin', email, passwordHash, role: 'admin' })
    if (admin) {
      console.log('Admin account created.')
      return
    }
    const existing = await userModel.findForLogin(db, email)
    if (existing?.user.role !== 'admin') {
      throw new Error('ADMIN_EMAIL already belongs to a student. Use a different email.')
    }
    console.log('This admin account already exists. Nothing was changed.')
  } finally {
    await db.close()
  }
}

main().catch((error: unknown) => {
  console.error('Creating the admin failed:', error instanceof Error ? error.message : error)
  process.exitCode = 1
})

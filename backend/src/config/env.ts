import { z } from 'zod'

/** An empty line in .env means "not set". */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema)

const databaseSchema = z.object({
  DATABASE_URL: z
    .string()
    .regex(/^postgres(ql)?:\/\//, 'must be a postgresql:// address')
    .refine((url) => URL.canParse(url), 'is not a valid address. URL-encode special characters in the password'),
  DATABASE_CA_CERT: optional(z.string().optional()),
})

const serverSchema = databaseSchema.extend({
  JWT_SECRET: z.string().min(32, 'must be at least 32 characters'),
  JWT_EXPIRES_IN: optional(
    z.string().regex(/^\d+[mhd]$/, 'must be a number followed by m, h or d, such as 12h').default('1d'),
  ),
  CLIENT_URL: z.url({ protocol: /^https?$/ }).transform((url) => new URL(url).origin),
  PORT: optional(z.coerce.number().int().min(1).max(65_535).default(4000)),
  TRUST_PROXY_HOPS: optional(z.coerce.number().int().min(0).max(10).default(0)),
})

const adminSchema = databaseSchema.extend({
  ADMIN_EMAIL: z.string(),
  ADMIN_PASSWORD: z.string(),
})

/** Names what is wrong without ever printing a value, since most values are secret. */
function read<T extends z.ZodType>(schema: T): z.infer<T> {
  const result = schema.safeParse(process.env)
  if (result.success) return result.data
  const problems = result.error.issues.map((issue) => {
    const name = String(issue.path[0])
    return `  ${name}: ${process.env[name] ? issue.message : 'is missing'}`
  })
  throw new Error(`Check these environment variables:\n${problems.join('\n')}`)
}

export const readDatabaseEnv = () => read(databaseSchema)
export const readServerEnv = () => read(serverSchema)
export const readAdminEnv = () => read(adminSchema)

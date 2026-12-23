import jwt from 'jsonwebtoken'

/** Tokens hold only the user's id. Role and status are read from the database each time. */
export function createToken(userId: string, secret: string, expiresIn: string): string {
  return jwt.sign({}, secret, {
    subject: userId,
    algorithm: 'HS256',
    expiresIn: expiresIn as jwt.SignOptions['expiresIn'] & string,
  })
}

/** The user's id, or null if the token is invalid or expired. */
export function readToken(token: string, secret: string): string | null {
  try {
    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] })
    return typeof payload === 'object' && payload.sub ? payload.sub : null
  } catch {
    return null
  }
}

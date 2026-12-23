import bcrypt from 'bcrypt'

const ROUNDS = 12
/** A real hash of a random string, for spending the same time when an email is unknown. */
const unknownUserHash = bcrypt.hash(crypto.randomUUID(), ROUNDS)

export const hashPassword = (password: string) => bcrypt.hash(password, ROUNDS)

/** Takes about as long with no hash, so timing does not reveal which emails are registered. */
export async function checkPassword(password: string, hash: string | undefined): Promise<boolean> {
  const matches = await bcrypt.compare(password, hash ?? (await unknownUserHash))
  return matches && hash !== undefined
}

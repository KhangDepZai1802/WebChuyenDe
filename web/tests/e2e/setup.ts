import { person, wipe } from '../helpers'

export default async function setup() {
  await wipe()
  await person('cogiao', 'Cô Giáo', 'teacher')
}

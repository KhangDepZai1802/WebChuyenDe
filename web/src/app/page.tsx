import { requireUser } from '@/lib/session'
import { SignOutButton } from '@/ui/SignOutButton'

export default async function Page() {
  const user = await requireUser()
  return <main><p>Chào {user.name}</p><SignOutButton /></main>
}

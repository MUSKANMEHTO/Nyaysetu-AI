import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import ConsumerDashboard from '@/components/ConsumerDashboard'

export default async function ConsumerPage() {
  const user = await currentUser()

  if (!user) redirect('/sign-in')

  const role = user.publicMetadata?.role
  if (!role) redirect('/select-role')
  if (role !== 'consumer') redirect('/')

  return (
    <ConsumerDashboard
      userId={user.id}
      userName={`${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User'}
    />
  )
}

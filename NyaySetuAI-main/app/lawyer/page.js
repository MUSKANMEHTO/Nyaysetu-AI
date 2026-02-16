import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import LawyerDashboard from '@/components/LawyerDashboard'

export default async function LawyerPage() {
  const user = await currentUser()

  if (!user) redirect('/sign-in')

  const role = user.publicMetadata?.role
  if (!role) redirect('/select-role')
  if (role !== 'lawyer') redirect('/')

  return (
    <LawyerDashboard
      userId={user.id}
      userName={`${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Lawyer'}
    />
  )
}

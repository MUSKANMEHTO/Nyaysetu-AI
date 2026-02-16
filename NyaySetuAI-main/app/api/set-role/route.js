import { auth, clerkClient } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { role } = await request.json()

    if (!role || !['consumer', 'lawyer'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role. Must be consumer or lawyer.' }, { status: 400 })
    }

    const client = await clerkClient()
    await client.users.updateUserMetadata(userId, {
      publicMetadata: { role },
    })

    return NextResponse.json({ success: true, role })
  } catch (error) {
    console.error('Set role error:', error)
    return NextResponse.json({ error: 'Failed to set role' }, { status: 500 })
  }
}

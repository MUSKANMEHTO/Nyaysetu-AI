import { auth, clerkClient } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import Lawyer from '@/lib/models/Lawyer'

// GET all lawyers
export async function GET(request) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const specialization = searchParams.get('specialization')
    const city = searchParams.get('city')

    const filter = { isAvailable: true }
    if (specialization) filter.specialization = { $regex: specialization, $options: 'i' }
    if (city) filter.city = { $regex: city, $options: 'i' }

    const lawyers = await Lawyer.find(filter).sort({ createdAt: -1 })
    return NextResponse.json({ lawyers })
  } catch (error) {
    console.error('Get lawyers error:', error)
    return NextResponse.json({ error: 'Failed to fetch lawyers' }, { status: 500 })
  }
}

// POST create/update lawyer profile
export async function POST(request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    const body = await request.json()

    // Get user name from Clerk
    const client = await clerkClient()
    const clerkUser = await client.users.getUser(userId)
    const name = body.name || `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || 'Lawyer'

    const existingLawyer = await Lawyer.findOne({ userId })

    if (existingLawyer) {
      // Update existing profile
      Object.assign(existingLawyer, {
        name,
        specialization: body.specialization,
        city: body.city,
        experience: body.experience,
        bio: body.bio,
        isAvailable: body.isAvailable !== undefined ? body.isAvailable : existingLawyer.isAvailable,
      })
      await existingLawyer.save()
      return NextResponse.json({ lawyer: existingLawyer })
    } else {
      // Create new profile
      const lawyer = new Lawyer({
        userId,
        name,
        specialization: body.specialization,
        city: body.city,
        experience: body.experience,
        bio: body.bio || '',
        isAvailable: body.isAvailable !== undefined ? body.isAvailable : true,
      })
      await lawyer.save()
      return NextResponse.json({ lawyer }, { status: 201 })
    }
  } catch (error) {
    console.error('Create/update lawyer error:', error)
    return NextResponse.json({ error: 'Failed to save lawyer profile' }, { status: 500 })
  }
}

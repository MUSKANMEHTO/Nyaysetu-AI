import { NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import Lawyer from '@/lib/models/Lawyer'

// GET single lawyer by userId
export async function GET(request, { params }) {
  try {
    await connectDB()
    const { id } = await params

    // Try finding by userId first, then by _id
    let lawyer = await Lawyer.findOne({ userId: id })
    if (!lawyer) {
      lawyer = await Lawyer.findById(id)
    }

    if (!lawyer) {
      return NextResponse.json({ error: 'Lawyer not found' }, { status: 404 })
    }

    return NextResponse.json({ lawyer })
  } catch (error) {
    console.error('Get lawyer error:', error)
    return NextResponse.json({ error: 'Failed to fetch lawyer' }, { status: 500 })
  }
}

import { auth, clerkClient } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import connectDB from '@/lib/db'
import CaseRequest from '@/lib/models/CaseRequest'

export async function GET(request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const role = searchParams.get('role')

    let filter = {}
    if (role === 'lawyer') {
      filter.lawyerId = userId
    } else {
      filter.consumerId = userId
    }

    const caseRequests = await CaseRequest.find(filter).sort({ createdAt: -1 }).lean()

    if (role !== 'lawyer') {
      const lawyerIds = [...new Set(caseRequests.map(c => c.lawyerId))]
      const Lawyer = (await import('@/lib/models/Lawyer')).default

      const lawyers = await Lawyer.find({ userId: { $in: lawyerIds } }).select('userId name')
      const lawyerMap = {}
      lawyers.forEach(l => {
        lawyerMap[l.userId] = l.name
      })

      caseRequests.forEach(c => {
        c.lawyerName = lawyerMap[c.lawyerId] || 'Unknown Lawyer'
      })
    }

    return NextResponse.json({ caseRequests })
  } catch (error) {
    console.error('Get case requests error:', error)
    return NextResponse.json({ error: 'Failed to fetch case requests' }, { status: 500 })
  }
}

// POST create case request
export async function POST(request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    const body = await request.json()

    // Get consumer name from Clerk
    const client = await clerkClient()
    const clerkUser = await client.users.getUser(userId)
    const consumerName = `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || 'Consumer'

    const caseRequest = new CaseRequest({
      consumerId: userId,
      consumerName,
      lawyerId: body.lawyerId,
      title: body.title,
      description: body.description,
      city: body.city || '',
      phone: body.phone || '',
      documentUrl: body.documentUrl || '',
      aiSummary: body.aiSummary || '',
    })

    await caseRequest.save()
    return NextResponse.json({ caseRequest }, { status: 201 })
  } catch (error) {
    console.error('Create case request error:', error)
    return NextResponse.json({ error: 'Failed to create case request' }, { status: 500 })
  }
}

// DELETE case request (for lawyer to reject)
export async function DELETE(request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Case request ID is required' }, { status: 400 })
    }

    const caseRequest = await CaseRequest.findById(id)
    if (!caseRequest) {
      return NextResponse.json({ error: 'Case request not found' }, { status: 404 })
    }

    if (caseRequest.lawyerId !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    await CaseRequest.findByIdAndDelete(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete case request error:', error)
    return NextResponse.json({ error: 'Failed to delete case request' }, { status: 500 })
  }
}

// PUT update case request status (accept)
export async function PUT(request) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    const body = await request.json()

    const caseRequest = await CaseRequest.findById(body.id)
    if (!caseRequest) {
      return NextResponse.json({ error: 'Case request not found' }, { status: 404 })
    }

    if (caseRequest.lawyerId !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action')

    if (action === 'summarize') {
      // Generate AI Summary
      try {
        const GoogleGenerativeAI = (await import('@google/generative-ai')).GoogleGenerativeAI
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

        const prompt = `
            You are a legal assistant. Summarize the following case request for a lawyer:
            
            Title: ${caseRequest.title}
            Description: ${caseRequest.description}
            City: ${caseRequest.city}
            
            Provide a concise summary highlighting the key legal issues and potential next steps.
            `

        const result = await model.generateContent(prompt)
        const response = result.response.text()

        caseRequest.aiSummary = response
        await caseRequest.save()

        return NextResponse.json({ caseRequest })
      } catch (error) {
        console.error('AI Summary Generation Error:', error)
        return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 })
      }
    } else {
      caseRequest.status = body.status || 'accepted'
      await caseRequest.save()
      return NextResponse.json({ caseRequest })
    }

  } catch (error) {
    console.error('Update case request error:', error)
    return NextResponse.json({ error: 'Failed to update case request' }, { status: 500 })
  }
}

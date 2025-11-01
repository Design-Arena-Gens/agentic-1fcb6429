import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { maxResults = 10, timeMin = new Date().toISOString() } = await request.json()

    if (!process.env.GOOGLE_CLIENT_ID) {
      return NextResponse.json({
        events: [],
        message: 'Google API not configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env'
      })
    }

    // Mock response for demo
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(14, 0, 0, 0)

    const mockEvents = [
      {
        id: '1',
        summary: 'Team Meeting',
        start: tomorrow.toISOString(),
        end: new Date(tomorrow.getTime() + 3600000).toISOString(),
        description: 'Weekly team sync',
      },
      {
        id: '2',
        summary: 'Project Review',
        start: new Date(tomorrow.getTime() + 7200000).toISOString(),
        end: new Date(tomorrow.getTime() + 10800000).toISOString(),
        description: 'Q4 project review',
      }
    ]

    return NextResponse.json({
      events: mockEvents.slice(0, maxResults),
      count: mockEvents.length,
      note: 'These are demo events. Configure Google OAuth for real data.'
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message, events: [] })
  }
}

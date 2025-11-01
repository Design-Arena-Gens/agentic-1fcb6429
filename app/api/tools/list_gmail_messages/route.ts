import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { maxResults = 10, query = '' } = await request.json()

    if (!process.env.GOOGLE_CLIENT_ID) {
      return NextResponse.json({
        messages: [],
        message: 'Google API not configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env'
      })
    }

    // Mock response for demo
    const mockMessages = [
      {
        id: '1',
        from: 'demo@example.com',
        subject: 'Welcome to your AI Assistant',
        snippet: 'This is a demo message. Configure Google OAuth to see real emails.',
        date: new Date().toISOString(),
      },
      {
        id: '2',
        from: 'notifications@example.com',
        subject: 'Setup Instructions',
        snippet: 'Add your Google OAuth credentials to connect Gmail.',
        date: new Date(Date.now() - 86400000).toISOString(),
      }
    ]

    return NextResponse.json({
      messages: mockMessages.slice(0, maxResults),
      count: mockMessages.length,
      note: 'These are demo messages. Configure Google OAuth for real data.'
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message, messages: [] })
  }
}

import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { summary, start, end, description } = await request.json()

    if (!process.env.GOOGLE_CLIENT_ID) {
      return NextResponse.json({
        success: false,
        message: 'Google API not configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env'
      })
    }

    // Mock response for demo
    return NextResponse.json({
      success: true,
      event: {
        id: 'demo-' + Date.now(),
        summary,
        start,
        end,
        description,
      },
      message: `Demo: Would create event "${summary}"`,
      note: 'Configure Google OAuth to create real events'
    })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message })
  }
}

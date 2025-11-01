import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { to, subject, body } = await request.json()

    if (!process.env.GOOGLE_CLIENT_ID) {
      return NextResponse.json({
        success: false,
        message: 'Google API not configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env'
      })
    }

    // Mock response for demo
    return NextResponse.json({
      success: true,
      message: `Demo: Would send email to ${to} with subject "${subject}"`,
      note: 'Configure Google OAuth to send real emails'
    })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message })
  }
}

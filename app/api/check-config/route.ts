import { NextResponse } from 'next/server'

export async function GET() {
  const configured = !!(
    process.env.OPENAI_API_KEY &&
    (process.env.NOTION_API_KEY || process.env.GOOGLE_CLIENT_ID)
  )

  return NextResponse.json({ configured })
}

import { NextRequest, NextResponse } from 'next/server'
import { Client } from '@notionhq/client'

export async function POST(request: NextRequest) {
  try {
    const { filter } = await request.json()

    if (!process.env.NOTION_API_KEY || !process.env.NOTION_DATABASE_ID) {
      return NextResponse.json({
        pages: [],
        message: 'Notion not configured. Add NOTION_API_KEY and NOTION_DATABASE_ID to .env'
      })
    }

    const notion = new Client({ auth: process.env.NOTION_API_KEY })

    const response = await notion.databases.query({
      database_id: process.env.NOTION_DATABASE_ID,
    })

    const pages = response.results.map((page: any) => ({
      id: page.id,
      title: page.properties.Name?.title?.[0]?.plain_text || 'Untitled',
      url: page.url,
      created: page.created_time,
    }))

    return NextResponse.json({ pages, count: pages.length })
  } catch (error: any) {
    return NextResponse.json({ error: error.message, pages: [] })
  }
}

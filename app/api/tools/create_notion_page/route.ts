import { NextRequest, NextResponse } from 'next/server'
import { Client } from '@notionhq/client'

export async function POST(request: NextRequest) {
  try {
    const { title, content } = await request.json()

    if (!process.env.NOTION_API_KEY || !process.env.NOTION_DATABASE_ID) {
      return NextResponse.json({
        success: false,
        message: 'Notion not configured. Add NOTION_API_KEY and NOTION_DATABASE_ID to .env'
      })
    }

    const notion = new Client({ auth: process.env.NOTION_API_KEY })

    const response = await notion.pages.create({
      parent: { database_id: process.env.NOTION_DATABASE_ID },
      properties: {
        Name: {
          title: [
            {
              text: {
                content: title,
              },
            },
          ],
        },
      },
      children: content ? [
        {
          object: 'block',
          type: 'paragraph',
          paragraph: {
            rich_text: [
              {
                type: 'text',
                text: {
                  content: content,
                },
              },
            ],
          },
        },
      ] : [],
    })

    return NextResponse.json({
      success: true,
      page: {
        id: response.id,
        url: 'url' in response ? response.url : undefined,
      }
    })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message })
  }
}

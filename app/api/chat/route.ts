import { NextRequest, NextResponse } from 'next/server'
import { OpenAI } from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'demo-key',
})

// Tool definitions for function calling
const tools = [
  {
    type: 'function',
    function: {
      name: 'list_notion_pages',
      description: 'List pages from a Notion database',
      parameters: {
        type: 'object',
        properties: {
          filter: {
            type: 'string',
            description: 'Optional filter for pages',
          },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_notion_page',
      description: 'Create a new page in Notion',
      parameters: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'The title of the page',
          },
          content: {
            type: 'string',
            description: 'The content of the page',
          },
        },
        required: ['title'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_gmail_messages',
      description: 'List recent Gmail messages',
      parameters: {
        type: 'object',
        properties: {
          maxResults: {
            type: 'number',
            description: 'Maximum number of messages to return (default: 10)',
          },
          query: {
            type: 'string',
            description: 'Gmail search query (e.g., "is:unread", "from:example@gmail.com")',
          },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'send_gmail_message',
      description: 'Send an email via Gmail',
      parameters: {
        type: 'object',
        properties: {
          to: {
            type: 'string',
            description: 'Recipient email address',
          },
          subject: {
            type: 'string',
            description: 'Email subject',
          },
          body: {
            type: 'string',
            description: 'Email body content',
          },
        },
        required: ['to', 'subject', 'body'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_calendar_events',
      description: 'List upcoming Google Calendar events',
      parameters: {
        type: 'object',
        properties: {
          maxResults: {
            type: 'number',
            description: 'Maximum number of events to return (default: 10)',
          },
          timeMin: {
            type: 'string',
            description: 'Start time in ISO format (default: now)',
          },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_calendar_event',
      description: 'Create a new Google Calendar event',
      parameters: {
        type: 'object',
        properties: {
          summary: {
            type: 'string',
            description: 'Event title',
          },
          start: {
            type: 'string',
            description: 'Start time in ISO format',
          },
          end: {
            type: 'string',
            description: 'End time in ISO format',
          },
          description: {
            type: 'string',
            description: 'Event description',
          },
        },
        required: ['summary', 'start', 'end'],
      },
    },
  },
]

async function executeFunction(name: string, args: any) {
  try {
    const response = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/tools/${name}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    })
    return await response.json()
  } catch (error) {
    return { error: `Failed to execute ${name}: ${error}` }
  }
}

export async function POST(request: NextRequest) {
  try {
    const { message, history } = await request.json()

    // Check if OpenAI is configured
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({
        response: 'I\'m running in demo mode. To enable full AI functionality, please add your OPENAI_API_KEY to the .env file.\n\nHere are the capabilities I would have:\n\n📝 Notion: Create, read, and update pages in your workspace\n📧 Gmail: Read, send, and manage emails\n📅 Calendar: View and create events\n\nExample commands:\n- "Show my calendar for tomorrow"\n- "Create a Notion page for my meeting notes"\n- "Check my unread emails"\n- "Schedule a meeting for next Monday at 2pm"'
      })
    }

    const messages = [
      {
        role: 'system',
        content: `You are a helpful AI assistant that manages Notion, Gmail, and Google Calendar for the user.

You have access to the following tools:
- Notion: list_notion_pages, create_notion_page
- Gmail: list_gmail_messages, send_gmail_message
- Calendar: list_calendar_events, create_calendar_event

When the user asks about their schedule, emails, or tasks, use the appropriate tools to help them.
Always be concise and friendly. Format responses in a clear, readable way.

Current date and time: ${new Date().toISOString()}`
      },
      ...history.slice(-5).map((msg: any) => ({
        role: msg.role,
        content: msg.content
      })),
      {
        role: 'user',
        content: message
      }
    ]

    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: messages as any,
      tools: tools as any,
      tool_choice: 'auto',
    })

    let responseMessage = completion.choices[0].message

    // Handle function calls
    if (responseMessage.tool_calls) {
      const toolCalls = responseMessage.tool_calls

      for (const toolCall of toolCalls) {
        const functionName = toolCall.function.name
        const functionArgs = JSON.parse(toolCall.function.arguments)

        const functionResponse = await executeFunction(functionName, functionArgs)

        messages.push({
          role: 'assistant',
          content: responseMessage.content || '',
          tool_calls: toolCalls as any,
        } as any)

        messages.push({
          role: 'tool',
          tool_call_id: toolCall.id,
          content: JSON.stringify(functionResponse),
        } as any)
      }

      const secondCompletion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: messages as any,
      })

      responseMessage = secondCompletion.choices[0].message
    }

    return NextResponse.json({
      response: responseMessage.content || 'I processed your request.'
    })
  } catch (error: any) {
    console.error('Chat error:', error)
    return NextResponse.json({
      response: `I encountered an error: ${error.message || 'Unknown error'}. Please make sure your API keys are configured correctly.`
    }, { status: 500 })
  }
}

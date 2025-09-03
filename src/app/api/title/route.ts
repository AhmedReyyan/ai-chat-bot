import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { streamGroqChat } from '@/lib/groq'
import { titleRequestSchema } from '@/lib/schemas'
import { JOHN_DOE_SYSTEM_PROMPT } from '@/lib/persona'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { conversationId } = titleRequestSchema.parse(body)

    // Get conversation with messages
    const conversation = await db.conversation.findUnique({
      where: { id: conversationId },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    })

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
    }

    // Find first user message
    const firstUserMessage = conversation.messages.find((m: any) => m.role === 'user')
    if (!firstUserMessage) {
      return NextResponse.json({ error: 'No user messages found' }, { status: 400 })
    }

    // Generate title using Groq
    const titlePrompt = `Generate a very short title (max 6 words) for a conversation that started with this message: "${firstUserMessage.content}"`
    
    const completion = await streamGroqChat(conversation.model, [
      { role: 'system', content: JOHN_DOE_SYSTEM_PROMPT },
      { role: 'user', content: titlePrompt }
    ])

    let title = ''
    for await (const chunk of completion) {
      const content = chunk.choices[0]?.delta?.content || ''
      if (content) {
        title += content
      }
    }

    // Clean up title
    title = title.trim().replace(/['"]/g, '').slice(0, 50)

    // Update conversation with title
    await db.conversation.update({
      where: { id: conversationId },
      data: { title },
    })

    return NextResponse.json({ title })
  } catch (error) {
    console.error('Title generation error:', error)
    return NextResponse.json({ error: 'Failed to generate title' }, { status: 500 })
  }
}

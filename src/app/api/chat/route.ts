import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { streamGroqChat, AVAILABLE_MODELS } from '@/lib/groq'
import { checkRateLimit, getClientIP } from '@/lib/rateLimit'
import { chatRequestSchema } from '@/lib/schemas'
import { JOHN_DOE_SYSTEM_PROMPT } from '@/lib/persona'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { conversationId, model = 'llama-3.3-70b-versatile', messages } = chatRequestSchema.parse(body)

    // Validate model
    if (!AVAILABLE_MODELS.some(m => m.id === model)) {
      return NextResponse.json({ error: 'Invalid model' }, { status: 400 })
    }

    // Check rate limit
    const clientIP = getClientIP(request)
    const rateLimit = await checkRateLimit(clientIP)
    
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { 
          error: 'Rate limit exceeded', 
          remaining: rateLimit.remaining,
          resetTime: rateLimit.resetTime 
        },
        { status: 429 }
      )
    }

    // Get or create conversation
    let conversation
    if (conversationId) {
      conversation = await db.conversation.findUnique({
        where: { id: conversationId },
        include: { messages: true },
      })
    }

    if (!conversation) {
      conversation = await db.conversation.create({
        data: {
          model,
        },
        include: { messages: true },
      })
    }

    // Prepare messages with system prompt
    const systemMessage = { role: 'system' as const, content: JOHN_DOE_SYSTEM_PROMPT }
    const groqMessages = [systemMessage, ...messages]

    // Save user message
    const userMessage = messages[messages.length - 1]
    await db.message.create({
      data: {
        conversationId: conversation.id,
        role: userMessage.role,
        content: userMessage.content,
      },
    })

    // Create streaming response
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const completion = await streamGroqChat(model, groqMessages)
          
          let assistantContent = ''
          
          for await (const chunk of completion) {
            const content = chunk.choices[0]?.delta?.content || ''
            if (content) {
              assistantContent += content
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content, conversationId: conversation.id })}\n\n`))
            }
          }

          // Save assistant message
          await db.message.create({
            data: {
              conversationId: conversation.id,
              role: 'assistant',
              content: assistantContent,
            },
          })

          // Update conversation timestamp
          await db.conversation.update({
            where: { id: conversation.id },
            data: { updatedAt: new Date() },
          })

          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true, conversationId: conversation.id })}\n\n`))
          controller.close()
        } catch (error) {
          console.error('Streaming error:', error)
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: 'Streaming failed' })}\n\n`))
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

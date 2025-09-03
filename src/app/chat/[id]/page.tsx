'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { MessageList } from '@/components/chat/MessageList'
import { Composer } from '@/components/chat/Composer'
import { Sidebar } from '@/components/chat/Sidebar'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { type ModelId } from '@/lib/groq'

interface Message {
  id: string
  role: 'system' | 'user' | 'assistant'
  content: string
  createdAt: Date | string
}

interface Conversation {
  id: string
  title: string | null
  createdAt: Date | string
  updatedAt: Date | string
}

export default function ChatPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const conversationId = params.id as string
  const isNewChat = conversationId === 'new'
  const initialPrompt = searchParams.get('prompt')

  const [messages, setMessages] = useState<Message[]>([])
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [currentConversationId, setCurrentConversationId] = useState<string | undefined>()
  const [isGenerating, setIsGenerating] = useState(false)
  const [abortController, setAbortController] = useState<AbortController | null>(null)

  // Fetch conversations for sidebar
  useEffect(() => {
    fetchConversations()
  }, [])

  // Fetch messages for current conversation
  useEffect(() => {
    if (!isNewChat && conversationId) {
      fetchMessages(conversationId)
      setCurrentConversationId(conversationId)
    } else if (isNewChat) {
      setMessages([])
      setCurrentConversationId(undefined)
      
      // Auto-send initial prompt if provided
      if (initialPrompt) {
        setTimeout(() => {
          handleSendMessage(initialPrompt, 'llama-3.3-70b-versatile')
        }, 500)
      }
    }
  }, [conversationId, isNewChat, initialPrompt])

  const fetchConversations = async () => {
    try {
      const response = await fetch('/api/conversations')
      if (response.ok) {
        const data = await response.json()
        setConversations(data.conversations || [])
      }
    } catch (error) {
      console.error('Failed to fetch conversations:', error)
    }
  }

  const fetchMessages = async (id: string) => {
    try {
      const response = await fetch(`/api/conversations/${id}/messages`)
      if (response.ok) {
        const data = await response.json()
        setMessages(data.messages || [])
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error)
      toast.error('Failed to load conversation')
    }
  }

  const handleSendMessage = useCallback(async (content: string, model: ModelId) => {
    if (isGenerating) return

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      createdAt: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setIsGenerating(true)

    try {
      const controller = new AbortController()
      setAbortController(controller)

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversationId: currentConversationId,
          model,
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content,
          })),
        }),
        signal: controller.signal,
      })

      if (!response.ok) {
        if (response.status === 429) {
          const errorData = await response.json()
          toast.error(`Rate limit exceeded. Try again in ${Math.ceil((new Date(errorData.resetTime).getTime() - Date.now()) / 60000)} minutes.`)
        } else {
          toast.error('Failed to send message')
        }
        return
      }

      const reader = response.body?.getReader()
      if (!reader) {
        toast.error('Failed to read response')
        return
      }

      let assistantContent = ''
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: '',
        createdAt: new Date(),
      }

      setMessages(prev => [...prev, assistantMessage])

      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              if (data.content) {
                assistantContent += data.content
                setMessages(prev => 
                  prev.map(m => 
                    m.id === assistantMessage.id 
                      ? { ...m, content: assistantContent }
                      : m
                  )
                )
              }
              if (data.conversationId && !currentConversationId) {
                setCurrentConversationId(data.conversationId)
                // Update URL without page reload
                window.history.replaceState(null, '', `/chat/${data.conversationId}`)
              }
              if (data.done) {
                // Generate title for new conversations
                if (data.conversationId && messages.length === 0) {
                  generateTitle(data.conversationId)
                }
                fetchConversations() // Refresh sidebar
              }
            } catch (error) {
              console.error('Failed to parse SSE data:', error)
            }
          }
        }
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        toast.info('Generation stopped')
      } else {
        console.error('Chat error:', error)
        toast.error('Failed to send message')
      }
    } finally {
      setIsGenerating(false)
      setAbortController(null)
    }
  }, [messages, currentConversationId, isGenerating])

  const generateTitle = async (id: string) => {
    try {
      await fetch('/api/title', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ conversationId: id }),
      })
    } catch (error) {
      console.error('Failed to generate title:', error)
    }
  }

  const handleStopGeneration = () => {
    if (abortController) {
      abortController.abort()
    }
  }

  const handleRetry = () => {
    if (messages.length > 0) {
      const lastUserMessage = [...messages].reverse().find(m => m.role === 'user')
      if (lastUserMessage) {
        // Remove the last assistant message if it exists
        setMessages(prev => {
          const lastAssistantIndex = prev.findLastIndex(m => m.role === 'assistant')
          if (lastAssistantIndex !== -1) {
            return prev.slice(0, lastAssistantIndex)
          }
          return prev
        })
        handleSendMessage(lastUserMessage.content, 'llama-3.3-70b-versatile')
      }
    }
  }

  const handleNewChat = () => {
    router.push('/chat/new')
  }

  const handleSelectConversation = (id: string) => {
    router.push(`/chat/${id}`)
  }

  const handleDeleteConversation = async (id: string) => {
    try {
      const response = await fetch(`/api/conversations/${id}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        setConversations(prev => prev.filter(c => c.id !== id))
        if (currentConversationId === id) {
          router.push('/chat/new')
        }
      } else {
        toast.error('Failed to delete conversation')
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error)
      toast.error('Failed to delete conversation')
    }
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center gap-4 p-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/')}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-semibold">
              {isNewChat ? 'New Chat' : 'Chat with John Doe'}
            </h1>
          </div>
          <Sidebar
            conversations={conversations}
            currentConversationId={currentConversationId}
            onNewChat={handleNewChat}
            onSelectConversation={handleSelectConversation}
            onDeleteConversation={handleDeleteConversation}
            isMobile={true}
          />
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        <div className="hidden md:block">
          <Sidebar
            conversations={conversations}
            currentConversationId={currentConversationId}
            onNewChat={handleNewChat}
            onSelectConversation={handleSelectConversation}
            onDeleteConversation={handleDeleteConversation}
            isMobile={false}
          />
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 min-h-0">
            <MessageList messages={messages} isLoading={isGenerating} />
          </div>
          <div className="shrink-0">
            <Composer
              onSendMessage={handleSendMessage}
              onStopGeneration={handleStopGeneration}
              onRetry={handleRetry}
              isLoading={isGenerating}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

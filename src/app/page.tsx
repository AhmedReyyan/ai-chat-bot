'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { MessageSquare, Sparkles, Zap, Users } from 'lucide-react'
import { toast } from 'sonner'

interface Conversation {
  id: string
  title: string | null
  createdAt: Date | string
  updatedAt: Date | string
}

export default function HomePage() {
  const router = useRouter()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchConversations()
  }, [])

  const fetchConversations = async () => {
    try {
      const response = await fetch('/api/conversations')
      if (response.ok) {
        const data = await response.json()
        setConversations(data.conversations || [])
      }
    } catch (error) {
      console.error('Failed to fetch conversations:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleNewChat = () => {
    router.push('/chat/new')
  }

  const handleContinueChat = (conversationId: string) => {
    router.push(`/chat/${conversationId}`)
  }

  const quickStartPrompts = [
    "Help me write a bio where I'm mysteriously competent.",
    "Roast my to-do list like a kind friend.",
    "Summarize this article like a detective who's not allowed to reveal sources.",
  ]

  const handleQuickStart = (prompt: string) => {
    // Create a new chat with the prompt
    router.push(`/chat/new?prompt=${encodeURIComponent(prompt)}`)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="text-6xl mb-4">👤</div>
          <h1 className="text-4xl font-bold mb-4">John Doe AI</h1>
          <p className="text-xl text-muted-foreground mb-2">
            The world's most famous nobody
          </p>
          <p className="text-muted-foreground">
            Witty, helpful, and mysteriously competent since 1999
          </p>
        </div>

        {/* Main Actions */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-6 text-center hover:shadow-lg transition-shadow cursor-pointer" onClick={handleNewChat}>
              <MessageSquare className="h-12 w-12 mx-auto mb-4 text-primary" />
              <h3 className="text-lg font-semibold mb-2">Start New Chat</h3>
              <p className="text-muted-foreground text-sm">
                Begin a fresh conversation with John Doe
              </p>
            </Card>

            {conversations.length > 0 && (
              <Card className="p-6 text-center hover:shadow-lg transition-shadow cursor-pointer" onClick={() => handleContinueChat(conversations[0].id)}>
                <Users className="h-12 w-12 mx-auto mb-4 text-primary" />
                <h3 className="text-lg font-semibold mb-2">Continue Chat</h3>
                <p className="text-muted-foreground text-sm">
                  Pick up where you left off
                </p>
              </Card>
            )}
          </div>
        </div>

        {/* Quick Start Prompts */}
        <div className="max-w-4xl mx-auto mb-12">
          <h2 className="text-2xl font-semibold text-center mb-6">Quick Start</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {quickStartPrompts.map((prompt, index) => (
              <Card
                key={index}
                className="p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleQuickStart(prompt)}
              >
                <div className="flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <p className="text-sm">{prompt}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Conversations */}
        {conversations.length > 0 && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-semibold text-center mb-6">Recent Conversations</h2>
            <div className="grid gap-3">
              {conversations.slice(0, 5).map((conversation) => (
                <Card
                  key={conversation.id}
                  className="p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => handleContinueChat(conversation.id)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">
                        {conversation.title || 'New Conversation'}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {new Date(conversation.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Zap className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Features */}
        <div className="max-w-4xl mx-auto mt-16">
          <h2 className="text-2xl font-semibold text-center mb-8">Why John Doe?</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="text-center">
              <div className="text-3xl mb-3">🎭</div>
              <h3 className="font-semibold mb-2">Witty & Self-Aware</h3>
              <p className="text-sm text-muted-foreground">
                John Doe brings humor and personality to every conversation
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-3">⚡</div>
              <h3 className="font-semibold mb-2">Lightning Fast</h3>
              <p className="text-sm text-muted-foreground">
                Powered by Groq's ultra-fast inference for instant responses
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-3">🔒</div>
              <h3 className="font-semibold mb-2">Privacy First</h3>
              <p className="text-sm text-muted-foreground">
                Your conversations are stored locally and never shared
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
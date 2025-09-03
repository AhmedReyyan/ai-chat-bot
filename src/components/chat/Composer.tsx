'use client'

import { useState, useRef, KeyboardEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ModelSelector } from './ModelSelector'
import { Send, Square, RotateCcw } from 'lucide-react'
import { type ModelId } from '@/lib/groq'

interface ComposerProps {
  onSendMessage: (message: string, model: ModelId) => void
  onStopGeneration: () => void
  onRetry: () => void
  isLoading: boolean
  disabled?: boolean
}

export function Composer({
  onSendMessage,
  onStopGeneration,
  onRetry,
  isLoading,
  disabled,
}: ComposerProps) {
  const [message, setMessage] = useState('')
  const [selectedModel, setSelectedModel] = useState<ModelId>('llama-3.3-70b-versatile')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSubmit = () => {
    if (!message.trim() || isLoading || disabled) return
    
    onSendMessage(message.trim(), selectedModel)
    setMessage('')
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
    }
  }

  return (
    <div className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 p-4">
      <div className="max-w-4xl mx-auto space-y-4">
        {/* Model selector and controls */}
        <div className="flex items-center justify-between">
          <ModelSelector
            selectedModel={selectedModel}
            onModelChange={setSelectedModel}
            disabled={isLoading || disabled}
          />
          
          <div className="flex items-center gap-2">
            {isLoading ? (
              <Button
                variant="outline"
                size="sm"
                onClick={onStopGeneration}
                className="gap-2"
              >
                <Square className="h-3 w-3" />
                Stop
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
                disabled={disabled}
                className="gap-2"
              >
                <RotateCcw className="h-3 w-3" />
                Retry
              </Button>
            )}
          </div>
        </div>

        {/* Message input */}
        <div className="flex gap-2">
          <Textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value)
              adjustTextareaHeight()
            }}
            onKeyDown={handleKeyDown}
            placeholder="Ask John Doe anything..."
            disabled={isLoading || disabled}
            className="min-h-[44px] max-h-[120px] resize-none"
            rows={1}
          />
          <Button
            onClick={handleSubmit}
            disabled={!message.trim() || isLoading || disabled}
            size="sm"
            className="shrink-0 h-11 w-11 p-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>

        {/* Helper text */}
        <p className="text-xs text-muted-foreground text-center">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  )
}

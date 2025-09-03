import { z } from 'zod'

export const chatMessageSchema = z.object({
  role: z.enum(['system', 'user', 'assistant']),
  content: z.string().min(1),
})

export const chatRequestSchema = z.object({
  conversationId: z.string().optional(),
  model: z.string().optional(),
  messages: z.array(chatMessageSchema).min(1),
})

export const titleRequestSchema = z.object({
  conversationId: z.string(),
})

export type ChatMessage = z.infer<typeof chatMessageSchema>
export type ChatRequest = z.infer<typeof chatRequestSchema>
export type TitleRequest = z.infer<typeof titleRequestSchema>

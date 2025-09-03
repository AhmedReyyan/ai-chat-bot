import Groq from 'groq-sdk'

// Only instantiate Groq client on server side
export function getGroqClient() {
  if (typeof window !== 'undefined') {
    throw new Error('Groq client should only be used on the server side')
  }
  
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY environment variable is not set')
  }
  
  return new Groq({
    apiKey: process.env.GROQ_API_KEY,
  })
}

export async function streamGroqChat(
  model: string,
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[]
) {
  const groq = getGroqClient()
  
  const completion = await groq.chat.completions.create({
    model,
    stream: true,
    messages,
    temperature: 0.7,
  })

  return completion
}

export const AVAILABLE_MODELS = [
  {
    id: 'llama-3.3-70b-versatile',
    name: 'Llama 3.3 70B',
    description: 'Most capable model (default)',
  },
  {
    id: 'llama-3.1-8b-instant',
    name: 'Llama 3.1 8B',
    description: 'Faster, smaller model',
  },
  {
    id: 'mixtral-8x7b-32768',
    name: 'Mixtral 8x7B',
    description: 'Mixture of experts model',
  },
] as const

export type ModelId = typeof AVAILABLE_MODELS[number]['id']

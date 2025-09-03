import { db } from './db'

const RATE_LIMIT_WINDOW = 60 * 60 * 1000 // 1 hour in milliseconds
const RATE_LIMIT_MAX_REQUESTS = 60 // 60 requests per hour

export async function checkRateLimit(key: string): Promise<{
  allowed: boolean
  remaining: number
  resetTime: Date
}> {
  const now = new Date()
  const windowStart = new Date(now.getTime() - RATE_LIMIT_WINDOW)

  // Clean up old entries
  await db.rateLimit.deleteMany({
    where: {
      window: {
        lt: windowStart,
      },
    },
  })

  // Get or create rate limit entry
  let rateLimit = await db.rateLimit.findUnique({
    where: { key },
  })

  if (!rateLimit) {
    rateLimit = await db.rateLimit.create({
      data: {
        key,
        count: 0,
        window: now,
      },
    })
  }

  // Check if we're in a new window
  if (rateLimit.window < windowStart) {
    rateLimit = await db.rateLimit.update({
      where: { key },
      data: {
        count: 0,
        window: now,
      },
    })
  }

  const allowed = rateLimit.count < RATE_LIMIT_MAX_REQUESTS
  const remaining = Math.max(0, RATE_LIMIT_MAX_REQUESTS - rateLimit.count)
  const resetTime = new Date(rateLimit.window.getTime() + RATE_LIMIT_WINDOW)

  if (allowed) {
    // Increment counter
    await db.rateLimit.update({
      where: { key },
      data: {
        count: rateLimit.count + 1,
      },
    })
  }

  return { allowed, remaining, resetTime }
}

export function getClientIP(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const realIP = request.headers.get('x-real-ip')
  
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  
  if (realIP) {
    return realIP
  }
  
  return 'unknown'
}

import { NextRequest, NextResponse } from 'next/server'
import { checkRateLimit, getClientIP } from '@/lib/rateLimit'

export async function GET(request: NextRequest) {
  try {
    const clientIP = getClientIP(request)
    const rateLimit = await checkRateLimit(clientIP)
    
    return NextResponse.json({
      allowed: rateLimit.allowed,
      remaining: rateLimit.remaining,
      resetTime: rateLimit.resetTime,
    })
  } catch (error) {
    console.error('Rate limit check error:', error)
    return NextResponse.json({ error: 'Failed to check rate limit' }, { status: 500 })
  }
}

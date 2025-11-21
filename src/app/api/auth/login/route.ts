import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()


    

    // Simple authentication for demo - in production, use proper password hashing
    const user = await db.user.findUnique({
      where: { email },
      include: {
        companies: {
          include: {
            company: true
          }
        }
      }
    })

    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    // For demo purposes, accept any password for the demo user
    if (email === 'demo@example.com') {
      // Return user info and company info
      const companyMember = user.companies[0]
      const company = companyMember?.company

      return NextResponse.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        },
        company: company ? {
          id: company.id,
          name: company.name,
          plan: company.plan,
          settings: {
            timezone: 'UTC',
            currency: 'USD'
          }
        } : null,
        companyRole: companyMember?.role || null
      })
    }

    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Login failed' }, { status: 500 })
  }
}
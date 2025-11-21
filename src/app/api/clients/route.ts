import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const clients = await db.client.findMany({
      include: {
        projects: {
          select: {
            id: true,
            name: true,
            status: true
          }
        },
        invoices: {
          select: {
            id: true,
            amount: true,
            status: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    const clientsWithStats = clients.map(client => ({
      ...client,
      projectCount: client.projects.length,
      totalInvoiced: client.invoices.reduce((sum, invoice) => sum + invoice.amount, 0),
      activeProjects: client.projects.filter(p => p.status === 'ACTIVE').length
    }))

    return NextResponse.json(clientsWithStats)
  } catch (error) {
    console.error('Error fetching clients:', error)
    return NextResponse.json({ error: 'Failed to fetch clients' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    
    const client = await db.client.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address,
        website: data.website,
        industry: data.industry,
        notes: data.notes,
        companyId: data.companyId,
        createdById: data.createdById,
        status: data.status || 'ACTIVE'
      }
    })

    return NextResponse.json(client)
  } catch (error) {
    console.error('Error creating client:', error)
    return NextResponse.json({ error: 'Failed to create client' }, { status: 500 })
  }
}
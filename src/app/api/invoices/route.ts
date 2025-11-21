import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const invoices = await db.invoice.findMany({
      include: {
        client: {
          select: {
            name: true,
            email: true
          }
        },
        items: true,
        createdBy: {
          select: {
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(invoices)
  } catch (error) {
    console.error('Error fetching invoices:', error)
    return NextResponse.json({ error: 'Failed to fetch invoices' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    
    // Generate invoice number
    const lastInvoice = await db.invoice.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { invoiceNumber: true }
    })
    
    const nextNumber = lastInvoice 
      ? parseInt(lastInvoice.invoiceNumber.replace('INV-', '')) + 1
      : 1
    const invoiceNumber = `INV-${nextNumber.toString().padStart(4, '0')}`

    const invoice = await db.invoice.create({
      data: {
        invoiceNumber,
        amount: data.amount,
        dueDate: new Date(data.dueDate),
        notes: data.notes,
        clientId: data.clientId,
        companyId: data.companyId,
        createdById: data.createdById,
        status: data.status || 'DRAFT',
        items: {
          create: data.items || []
        }
      },
      include: {
        client: true,
        items: true,
        createdBy: {
          select: {
            name: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json(invoice)
  } catch (error) {
    console.error('Error creating invoice:', error)
    return NextResponse.json({ error: 'Failed to create invoice' }, { status: 500 })
  }
}
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    // Get dashboard stats
    const [
      totalRevenue,
      activeProjects,
      totalHours,
      pendingInvoices
    ] = await Promise.all([
      // Total revenue from paid invoices
      db.invoice.aggregate({
        where: { status: 'PAID' },
        _sum: { amount: true }
      }),
      // Active projects count
      db.project.count({
        where: { status: 'ACTIVE' }
      }),
      // Total hours this month
      db.timeEntry.aggregate({
        where: {
          date: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        },
        _sum: { hours: true }
      }),
      // Pending invoices count
      db.invoice.count({
        where: { 
          status: { in: ['DRAFT', 'SENT'] },
          dueDate: { lt: new Date() }
        }
      })
    ])

    const stats = {
      totalRevenue: totalRevenue._sum.amount || 0,
      activeProjects,
      totalHours: totalHours._sum.hours || 0,
      pendingInvoices
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json({ error: 'Failed to fetch dashboard stats' }, { status: 500 })
  }
}
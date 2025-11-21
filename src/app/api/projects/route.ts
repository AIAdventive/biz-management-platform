import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const projects = await db.project.findMany({
      include: {
        client: {
          select: {
            name: true
          }
        },
        timeEntries: {
          select: {
            hours: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    const projectsWithStats = projects.map(project => ({
      ...project,
      totalHours: project.timeEntries.reduce((sum, entry) => sum + entry.hours, 0),
      clientName: project.client.name
    }))

    return NextResponse.json(projectsWithStats)
  } catch (error) {
    console.error('Error fetching projects:', error)
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    
    const project = await db.project.create({
      data: {
        name: data.name,
        description: data.description,
        clientId: data.clientId,
        companyId: data.companyId,
        createdById: data.createdById,
        budget: data.budget,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        priority: data.priority || 'MEDIUM',
        status: data.status || 'PLANNING'
      },
      include: {
        client: true
      }
    })

    return NextResponse.json(project)
  } catch (error) {
    console.error('Error creating project:', error)
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 })
  }
}
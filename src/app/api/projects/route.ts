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
    const { name, description, budget, clientId, userId, companyId } = await request.json()

    if (!name || !clientId || !userId || !companyId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    
    // FIXME: Replace this with a proper session management system to get the user and company IDs from the session.
    const newProject = await db.project.create({
      data: {
        name,
        description,
        budget,
        clientId,
        companyId,
        createdById: userId,
        status: 'PLANNING',
      },
    })

    return NextResponse.json(newProject, { status: 201 })
  } catch (error) {
    console.error('Error creating project:', error)
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 })
  }
}
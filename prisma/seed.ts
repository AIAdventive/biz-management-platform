import { db } from '../src/lib/db'

async function main() {
  console.log('Seeding database...')

  // Create a sample user
  const user = await db.user.create({
    data: {
      email: 'demo@example.com',
      name: 'Demo User',
      role: 'USER'
    }
  })

  // Create a sample company
  const company = await db.company.create({
    data: {
      name: 'Tech Solutions Inc.',
      description: 'A technology consulting company',
      industry: 'Technology',
      size: 'SMALL',
      plan: 'PRO',
      status: 'ACTIVE',
      members: {
        create: {
          userId: user.id,
          role: 'OWNER',
          status: 'ACTIVE'
        }
      },
      settings: {
        create: {
          timezone: 'UTC',
          currency: 'USD',
          weekStart: 1
        }
      }
    }
  })

  // Create sample clients
  const client1 = await db.client.create({
    data: {
      name: 'Global Enterprises',
      email: 'contact@global.com',
      phone: '+1-555-0101',
      website: 'https://global.com',
      industry: 'Manufacturing',
      status: 'ACTIVE',
      companyId: company.id,
      createdById: user.id
    }
  })

  const client2 = await db.client.create({
    data: {
      name: 'StartupXYZ',
      email: 'hello@startupxyz.com',
      phone: '+1-555-0102',
      website: 'https://startupxyz.com',
      industry: 'Technology',
      status: 'ACTIVE',
      companyId: company.id,
      createdById: user.id
    }
  })

  // Create sample projects
  const project1 = await db.project.create({
    data: {
      name: 'E-commerce Platform',
      description: 'Build a modern e-commerce platform with React and Node.js',
      status: 'ACTIVE',
      priority: 'HIGH',
      budget: 25000,
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-03-31'),
      clientId: client1.id,
      companyId: company.id,
      createdById: user.id
    }
  })

  const project2 = await db.project.create({
    data: {
      name: 'Mobile App Development',
      description: 'Develop a cross-platform mobile application',
      status: 'ACTIVE',
      priority: 'MEDIUM',
      budget: 18000,
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-04-15'),
      clientId: client2.id,
      companyId: company.id,
      createdById: user.id
    }
  })

  const project3 = await db.project.create({
    data: {
      name: 'Website Redesign',
      description: 'Complete redesign of company website',
      status: 'COMPLETED',
      priority: 'LOW',
      budget: 8000,
      startDate: new Date('2023-11-01'),
      endDate: new Date('2023-12-15'),
      clientId: client1.id,
      companyId: company.id,
      createdById: user.id
    }
  })

  // Create sample tasks
  await db.task.createMany({
    data: [
      {
        title: 'Frontend Development',
        description: 'Implement React components',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        projectId: project1.id,
        dueDate: new Date('2024-02-15')
      },
      {
        title: 'Backend API',
        description: 'Build REST API endpoints',
        status: 'TODO',
        priority: 'HIGH',
        projectId: project1.id,
        dueDate: new Date('2024-02-20')
      },
      {
        title: 'UI/UX Design',
        description: 'Create wireframes and mockups',
        status: 'COMPLETED',
        priority: 'MEDIUM',
        projectId: project2.id,
        dueDate: new Date('2024-01-30')
      }
    ]
  })

  // Create sample time entries
  await db.timeEntry.createMany({
    data: [
      {
        description: 'Frontend development - Product page',
        hours: 4.5,
        date: new Date('2024-01-15'),
        userId: user.id,
        projectId: project1.id
      },
      {
        description: 'UI/UX review and feedback',
        hours: 3.0,
        date: new Date('2024-01-15'),
        userId: user.id,
        projectId: project2.id
      },
      {
        description: 'Final testing and bug fixes',
        hours: 2.5,
        date: new Date('2024-01-14'),
        userId: user.id,
        projectId: project3.id
      },
      {
        description: 'Database schema design',
        hours: 5.0,
        date: new Date('2024-01-10'),
        userId: user.id,
        projectId: project1.id
      },
      {
        description: 'Client meeting and requirements gathering',
        hours: 2.0,
        date: new Date('2024-01-12'),
        userId: user.id,
        projectId: project2.id
      }
    ]
  })

  // Create sample invoices
  const invoice1 = await db.invoice.create({
    data: {
      invoiceNumber: 'INV-0001',
      amount: 12500,
      dueDate: new Date('2024-02-15'),
      status: 'PAID',
      notes: 'First milestone payment',
      clientId: client1.id,
      companyId: company.id,
      createdById: user.id,
      items: {
        create: [
          {
            description: 'Frontend Development (40 hours)',
            quantity: 40,
            rate: 150,
            amount: 6000
          },
          {
            description: 'Backend Development (30 hours)',
            quantity: 30,
            rate: 175,
            amount: 5250
          },
          {
            description: 'Project Management',
            quantity: 10,
            rate: 125,
            amount: 1250
          }
        ]
      }
    }
  })

  const invoice2 = await db.invoice.create({
    data: {
      invoiceNumber: 'INV-0002',
      amount: 8000,
      dueDate: new Date('2024-02-01'),
      status: 'SENT',
      notes: 'Website redesign completion',
      clientId: client1.id,
      companyId: company.id,
      createdById: user.id,
      items: {
        create: [
          {
            description: 'Website Design',
            quantity: 50,
            rate: 100,
            amount: 5000
          },
          {
            description: 'Responsive Development',
            quantity: 20,
            rate: 150,
            amount: 3000
          }
        ]
      }
    }
  })

  // Create sample notifications
  await db.notification.createMany({
    data: [
      {
        title: 'New Project Assigned',
        message: 'You have been assigned to the E-commerce Platform project',
        type: 'INFO',
        userId: user.id
      },
      {
        title: 'Invoice Paid',
        message: 'Invoice INV-0001 has been paid',
        type: 'SUCCESS',
        userId: user.id
      },
      {
        title: 'Project Deadline',
        message: 'Mobile App Development project deadline is approaching',
        type: 'WARNING',
        userId: user.id
      }
    ]
  })

  console.log('Database seeded successfully!')
  console.log(`Created user: ${user.email}`)
  console.log(`Created company: ${company.name}`)
  console.log(`Created clients: ${client1.name}, ${client2.name}`)
  console.log(`Created projects: ${project1.name}, ${project2.name}, ${project3.name}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
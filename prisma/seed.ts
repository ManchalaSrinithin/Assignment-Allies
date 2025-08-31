import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Clear existing data
  await prisma.payment.deleteMany()
  await prisma.earning.deleteMany()
  await prisma.projectMember.deleteMany()
  await prisma.note.deleteMany()
  await prisma.project.deleteMany()
  await prisma.client.deleteMany()
  await prisma.userSkill.deleteMany()
  await prisma.skill.deleteMany()
  await prisma.user.deleteMany()

  console.log('🧹 Cleared existing data')

  // Create skills
  const skills = await Promise.all([
    prisma.skill.create({ data: { name: 'React', category: 'Frontend', description: 'React.js development' } }),
    prisma.skill.create({ data: { name: 'Node.js', category: 'Backend', description: 'Node.js development' } }),
    prisma.skill.create({ data: { name: 'UI/UX Design', category: 'Design', description: 'User interface design' } }),
    prisma.skill.create({ data: { name: 'Project Management', category: 'Management', description: 'Project coordination' } }),
    prisma.skill.create({ data: { name: 'Database Design', category: 'Backend', description: 'Database architecture' } }),
  ])

  console.log('✅ Created skills')

  // Create users
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'alex.johnson@company.com',
        supabaseId: 'user-1',
        firstName: 'Alex',
        lastName: 'Johnson',
        avatar: '/placeholder-user.jpg',
        role: 'MANAGER',
        department: 'Engineering',
        position: 'Senior Developer',
        salary: 85000,
        hourlyRate: 45,
        joinDate: new Date('2022-01-15'),
        preferredCurrency: 'USD',
        skills: {
          create: [
            { skillId: skills[0].id, level: 'EXPERT' },
            { skillId: skills[1].id, level: 'ADVANCED' },
          ]
        }
      }
    }),
    prisma.user.create({
      data: {
        email: 'sarah.williams@company.com',
        supabaseId: 'user-2',
        firstName: 'Sarah',
        lastName: 'Williams',
        avatar: '/placeholder-user.jpg',
        role: 'MEMBER',
        department: 'Design',
        position: 'UI/UX Designer',
        salary: 72000,
        hourlyRate: 38,
        joinDate: new Date('2022-03-20'),
        preferredCurrency: 'USD',
        skills: {
          create: [
            { skillId: skills[2].id, level: 'EXPERT' },
            { skillId: skills[3].id, level: 'INTERMEDIATE' },
          ]
        }
      }
    }),
    prisma.user.create({
      data: {
        email: 'mike.chen@company.com',
        supabaseId: 'user-3',
        firstName: 'Mike',
        lastName: 'Chen',
        avatar: '/placeholder-user.jpg',
        role: 'MEMBER',
        department: 'Engineering',
        position: 'Backend Developer',
        salary: 78000,
        hourlyRate: 42,
        joinDate: new Date('2022-02-10'),
        preferredCurrency: 'USD',
        skills: {
          create: [
            { skillId: skills[1].id, level: 'EXPERT' },
            { skillId: skills[4].id, level: 'ADVANCED' },
          ]
        }
      }
    }),
    prisma.user.create({
      data: {
        email: 'emma.davis@company.com',
        supabaseId: 'user-4',
        firstName: 'Emma',
        lastName: 'Davis',
        avatar: '/placeholder-user.jpg',
        role: 'ADMIN',
        department: 'Management',
        position: 'Project Manager',
        salary: 95000,
        hourlyRate: 50,
        joinDate: new Date('2021-11-01'),
        preferredCurrency: 'USD',
        skills: {
          create: [
            { skillId: skills[3].id, level: 'EXPERT' },
            { skillId: skills[4].id, level: 'INTERMEDIATE' },
          ]
        }
      }
    }),
  ])

  console.log('✅ Created users')

  // Create clients
  const clients = await Promise.all([
    prisma.client.create({
      data: {
        name: 'Acme Corp',
        email: 'contact@acmecorp.com',
        phone: '+1-555-0101',
        company: 'Acme Corporation',
        website: 'https://acmecorp.com',
        notes: 'Enterprise client, prefers bank transfers'
      }
    }),
    prisma.client.create({
      data: {
        name: 'TechStart Inc',
        email: 'hello@techstart.com',
        phone: '+1-555-0102',
        company: 'TechStart Inc',
        website: 'https://techstart.com',
        notes: 'Startup client, flexible payment methods'
      }
    }),
    prisma.client.create({
      data: {
        name: 'Green Foods',
        email: 'info@greenfoods.com',
        phone: '+1-555-0103',
        company: 'Green Foods Ltd',
        website: 'https://greenfoods.com',
        notes: 'International client, prefers wire transfers'
      }
    }),
  ])

  console.log('✅ Created clients')

  // Create projects
  const projects = await Promise.all([
    prisma.project.create({
      data: {
        projectId: 'PRJ-001',
        name: 'Website Redesign',
        description: 'Complete redesign of corporate website with modern UI/UX',
        clientId: clients[0].id,
        creatorId: users[0].id,
        status: 'COMPLETED',
        priority: 'HIGH',
        budget: 5200,
        currency: 'USD',
        startDate: new Date('2023-05-10'),
        endDate: new Date('2023-06-15'),
        deadline: new Date('2023-06-15'),
        completedAt: new Date('2023-06-15'),
        paymentMode: 'BANK_TRANSFER',
        distributionType: 'EQUAL',
        members: {
          create: [
            { userId: users[0].id, role: 'Lead Developer', allocation: 50 },
            { userId: users[1].id, role: 'Designer', allocation: 50 },
          ]
        }
      }
    }),
    prisma.project.create({
      data: {
        projectId: 'PRJ-002',
        name: 'Mobile App Development',
        description: 'Cross-platform mobile application for iOS and Android',
        clientId: clients[1].id,
        creatorId: users[0].id,
        status: 'IN_PROGRESS',
        priority: 'MEDIUM',
        budget: 8500,
        currency: 'USD',
        startDate: new Date('2023-08-01'),
        deadline: new Date('2023-12-31'),
        paymentMode: 'PAYPAL',
        distributionType: 'MANUAL',
        members: {
          create: [
            { userId: users[0].id, role: 'Project Lead', allocation: 40 },
            { userId: users[1].id, role: 'UI Designer', allocation: 30 },
            { userId: users[2].id, role: 'Backend Developer', allocation: 30 },
          ]
        }
      }
    }),
    prisma.project.create({
      data: {
        projectId: 'PRJ-003',
        name: 'Brand Identity Package',
        description: 'Complete brand identity including logo, colors, and guidelines',
        clientId: clients[2].id,
        creatorId: users[1].id,
        status: 'COMPLETED',
        priority: 'LOW',
        budget: 3200,
        currency: 'USD',
        startDate: new Date('2023-09-01'),
        endDate: new Date('2023-09-30'),
        deadline: new Date('2023-09-30'),
        completedAt: new Date('2023-09-30'),
        paymentMode: 'WIRE_TRANSFER',
        distributionType: 'EQUAL',
        members: {
          create: [
            { userId: users[1].id, role: 'Lead Designer', allocation: 100 },
          ]
        }
      }
    }),
  ])

  console.log('✅ Created projects')

  // Create payments with auto-incrementing transaction IDs
  const payments = await Promise.all([
    prisma.payment.create({
      data: {
        projectId: projects[0].id,
        amount: 2600,
        currency: 'USD',
        paymentMode: 'BANK_TRANSFER',
        status: 'COMPLETED',
        description: 'Initial payment for website redesign',
        transactionId: 'TXN-001',
        paidAt: new Date('2023-05-15'),
        dueDate: new Date('2023-05-15'),
      }
    }),
    prisma.payment.create({
      data: {
        projectId: projects[0].id,
        amount: 2600,
        currency: 'USD',
        paymentMode: 'BANK_TRANSFER',
        status: 'COMPLETED',
        description: 'Final payment for website redesign',
        transactionId: 'TXN-002',
        paidAt: new Date('2023-06-15'),
        dueDate: new Date('2023-06-15'),
      }
    }),
    prisma.payment.create({
      data: {
        projectId: projects[1].id,
        amount: 4250,
        currency: 'USD',
        paymentMode: 'PAYPAL',
        status: 'COMPLETED',
        description: 'First milestone payment for mobile app',
        transactionId: 'TXN-003',
        paidAt: new Date('2023-08-15'),
        dueDate: new Date('2023-08-15'),
      }
    }),
    prisma.payment.create({
      data: {
        projectId: projects[1].id,
        amount: 4250,
        currency: 'USD',
        paymentMode: 'PAYPAL',
        status: 'PENDING',
        description: 'Second milestone payment for mobile app',
        transactionId: 'TXN-004',
        dueDate: new Date('2023-12-15'),
      }
    }),
    prisma.payment.create({
      data: {
        projectId: projects[2].id,
        amount: 3200,
        currency: 'USD',
        paymentMode: 'WIRE_TRANSFER',
        status: 'COMPLETED',
        description: 'Full payment for brand identity package',
        transactionId: 'TXN-005',
        paidAt: new Date('2023-09-30'),
        dueDate: new Date('2023-09-30'),
      }
    }),
  ])

  console.log('✅ Created payments')

  // Create earnings
  const earnings = await Promise.all([
    prisma.earning.create({
      data: {
        userId: users[0].id,
        projectId: projects[0].id,
        amount: 2600,
        currency: 'USD',
        type: 'project',
        description: 'Earnings from website redesign project',
      }
    }),
    prisma.earning.create({
      data: {
        userId: users[1].id,
        projectId: projects[0].id,
        amount: 2600,
        currency: 'USD',
        type: 'project',
        description: 'Earnings from website redesign project',
      }
    }),
    prisma.earning.create({
      data: {
        userId: users[0].id,
        projectId: projects[1].id,
        amount: 3400,
        currency: 'USD',
        type: 'project',
        description: 'Earnings from mobile app project (first milestone)',
      }
    }),
    prisma.earning.create({
      data: {
        userId: users[1].id,
        projectId: projects[1].id,
        amount: 2550,
        currency: 'USD',
        type: 'project',
        description: 'Earnings from mobile app project (first milestone)',
      }
    }),
    prisma.earning.create({
      data: {
        userId: users[2].id,
        projectId: projects[1].id,
        amount: 2550,
        currency: 'USD',
        type: 'project',
        description: 'Earnings from mobile app project (first milestone)',
      }
    }),
    prisma.earning.create({
      data: {
        userId: users[1].id,
        projectId: projects[2].id,
        amount: 3200,
        currency: 'USD',
        type: 'project',
        description: 'Earnings from brand identity project',
      }
    }),
  ])

  console.log('✅ Created earnings')

  // Create notes
  await Promise.all([
    prisma.note.create({
      data: {
        projectId: projects[0].id,
        userId: users[0].id,
        title: 'Client Feedback',
        content: 'Client requested additional revisions to the homepage layout. Changes implemented successfully.',
        isPrivate: false,
      }
    }),
    prisma.note.create({
      data: {
        projectId: projects[1].id,
        userId: users[0].id,
        title: 'Technical Decision',
        content: 'Decided to use React Native for cross-platform compatibility. This will save development time.',
        isPrivate: false,
      }
    }),
  ])

  console.log('✅ Created notes')

  console.log('🎉 Database seeding completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

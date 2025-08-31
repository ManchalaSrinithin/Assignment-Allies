const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function updateTransactionIds() {
  try {
    console.log('🔄 Starting transaction ID update...')

    // Get all payments ordered by creation date
    const payments = await prisma.payment.findMany({
      orderBy: { createdAt: 'asc' }
    })

    console.log(`📊 Found ${payments.length} payments to update`)

    // Update each payment with new transaction ID
    for (let i = 0; i < payments.length; i++) {
      const payment = payments[i]
      const newTransactionId = `TXN-${String(i + 1).padStart(3, '0')}`
      
      await prisma.payment.update({
        where: { id: payment.id },
        data: { transactionId: newTransactionId }
      })
      
      console.log(`✅ Updated ${payment.id} to ${newTransactionId}`)
    }

    console.log('🎉 All transaction IDs updated successfully!')
  } catch (error) {
    console.error('❌ Error updating transaction IDs:', error)
  } finally {
    await prisma.$disconnect()
  }
}

updateTransactionIds()


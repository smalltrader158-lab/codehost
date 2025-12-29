const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function clearData() {
    console.log('Starting data cleanup...')

    try {
        // Delete all campaigns
        const campaignResult = await prisma.campaign.deleteMany({})
        console.log(`Deleted ${campaignResult.count} campaigns.`)

        // Delete all subscribers
        const subscriberResult = await prisma.subscriber.deleteMany({})
        console.log(`Deleted ${subscriberResult.count} subscribers.`)

        console.log('Successfully cleared all lists. Application is now fresh.')
    } catch (error) {
        console.error('Error clearing data:', error)
        process.exit(1)
    } finally {
        await prisma.$disconnect()
    }
}

clearData()

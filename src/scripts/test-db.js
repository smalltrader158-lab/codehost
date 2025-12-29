const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function testSubscription() {
    console.log('Testing manual subscription upsert...')
    try {
        const testEndpoint = 'https://fcm.googleapis.com/fcm/send/test-endpoint-' + Date.now()
        const subscriber = await prisma.subscriber.upsert({
            where: { endpoint: testEndpoint },
            update: {
                p256dh: 'test-p256dh',
                auth: 'test-auth',
                userAgent: 'Test Agent',
                location: 'Test Location',
            },
            create: {
                endpoint: testEndpoint,
                p256dh: 'test-p256dh',
                auth: 'test-auth',
                userAgent: 'Test Agent',
                location: 'Test Location',
            },
        })
        console.log('Test subscriber upserted:', subscriber.id)

        const count = await prisma.subscriber.count()
        console.log('Total subscribers now:', count)

        // Cleanup the test subscriber
        await prisma.subscriber.delete({ where: { id: subscriber.id } })
        console.log('Test subscriber deleted.')
    } catch (error) {
        console.error('Database connection or query failed:', error)
    } finally {
        await prisma.$disconnect()
    }
}

testSubscription()

import { NextResponse } from 'next/server';
import webpush from 'web-push';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

function getCorsHeaders() {
    return {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };
}

export async function OPTIONS() {
    return NextResponse.json({}, { headers: getCorsHeaders() });
}

export async function POST(req: Request) {
    try {
        // Configure VAPID inside the handler to prevent build-time errors
        if (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
            webpush.setVapidDetails(
                'mailto:admin@notifly.com', // Replace with your email or domain email
                process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
                process.env.VAPID_PRIVATE_KEY
            );
        }

        const { title, message, icon, link } = await req.json();

        if (!title || !message) {
            return NextResponse.json({ error: 'Title and Message are required' }, { status: 400, headers: getCorsHeaders() });
        }

        // Save campaign to DB
        const campaign = await prisma.campaign.create({
            data: {
                title,
                message,
                icon,
                link,
                status: 'SENDING',
            },
        });

        // Fetch all subscribers
        const subscribers = await prisma.subscriber.findMany();
        let sentCountValue = 0;

        const pushPromises = subscribers.map(async (sub) => {
            const pushSubscription = {
                endpoint: sub.endpoint,
                keys: {
                    p256dh: sub.p256dh,
                    auth: sub.auth,
                },
            };

            const payload = JSON.stringify({
                title,
                message,
                icon: icon || '/favicon.ico',
                link: link || '/',
            });

            try {
                await webpush.sendNotification(pushSubscription, payload);
                sentCountValue++;
            } catch (error: unknown) {
                const err = error as { statusCode?: number };
                if (err.statusCode === 404 || err.statusCode === 410) {
                    // Subscription has expired or is no longer valid
                    console.log('Expired subscription found. Removing:', sub.endpoint);
                    await prisma.subscriber.delete({ where: { endpoint: sub.endpoint } });
                } else {
                    console.error('Push notification error for:', sub.endpoint, err);
                }
            }
        });

        await Promise.all(pushPromises);

        // Update campaign status
        await prisma.campaign.update({
            where: { id: campaign.id },
            data: {
                status: 'SENT',
                sentCount: sentCountValue,
            },
        });

        return NextResponse.json({ success: true, sentCount: sentCountValue }, { headers: getCorsHeaders() });
    } catch (error: unknown) {
        const err = error as { message?: string };
        console.error('Notification error:', err);
        return NextResponse.json({ error: 'Internal Server Error', details: err.message }, { status: 500, headers: getCorsHeaders() });
    }
}

import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

function getCorsHeaders() {
    return {
        'Access-Control-Allow-Origin': '*', // For security, you can replace * with your WordPress URL later
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };
}

export async function OPTIONS() {
    return NextResponse.json({}, { headers: getCorsHeaders() });
}

export async function POST(req: Request) {
    console.log('Notifly API: Received subscription request');
    try {
        const body = await req.json();
        console.log('Notifly API: Payload:', JSON.stringify(body, null, 2));
        console.log('Notifly API: Origin:', req.headers.get('origin'));
        console.log('Notifly API: User-Agent:', req.headers.get('user-agent'));

        const { subscription, userAgent, location } = body;

        if (!subscription || !subscription.endpoint) {
            console.error('Notifly API: Invalid subscription object - missing endpoint');
            return NextResponse.json({ error: 'Invalid subscription object' }, { status: 400, headers: getCorsHeaders() });
        }

        console.log('Notifly API: Upserting subscriber for endpoint:', subscription.endpoint.substring(0, 30) + '...');
        // Upsert the subscriber: if endpoint exists, update it; otherwise create a new one.
        const subscriber = await prisma.subscriber.upsert({
            where: { endpoint: subscription.endpoint },
            update: {
                p256dh: subscription.keys.p256dh,
                auth: subscription.keys.auth,
                userAgent: userAgent || null,
                location: location || null,
            },
            create: {
                endpoint: subscription.endpoint,
                p256dh: subscription.keys.p256dh,
                auth: subscription.keys.auth,
                userAgent: userAgent || null,
                location: location || null,
            },
        });

        console.log('Notifly API: Subscriber upserted successfully:', subscriber.id);
        revalidatePath('/admin');
        return NextResponse.json({ success: true, subscriber }, { headers: getCorsHeaders() });
    } catch (error: unknown) {
        const err = error as { message?: string; stack?: string };
        console.error('Notifly API: Error processing subscription:', err.message);
        console.error('Notifly API: Error Stack:', err.stack);
        return NextResponse.json({
            error: 'Internal Server Error',
            details: err.message,
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
        }, { status: 500, headers: getCorsHeaders() });
    }
}

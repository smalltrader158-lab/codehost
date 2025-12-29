'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function subscribeUserAction(data: {
    subscription: any;
    userAgent?: string;
    location?: string;
}) {
    const { subscription, userAgent, location } = data;

    if (!subscription || !subscription.endpoint) {
        throw new Error('Invalid subscription object');
    }

    try {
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

        revalidatePath('/admin');
        return { success: true, subscriber };
    } catch (error: any) {
        console.error('Subscription Action error:', error);
        throw new Error(error.message || 'Failed to subscribe');
    }
}

export async function getStatsAction() {
    console.log('Notifly: Fetching stats...');
    try {
        const subscriberCount = await prisma.subscriber.count();
        const campaignCount = await prisma.campaign.count();
        console.log(`Notifly: Stats found - Subs: ${subscriberCount}, Camps: ${campaignCount}`);

        const recentCampaigns = await prisma.campaign.findMany({
            orderBy: { createdAt: 'desc' },
            take: 5
        });

        return { subscriberCount, campaignCount, recentCampaigns };
    } catch (error) {
        console.error('Stats Action error:', error);
        return { subscriberCount: 0, campaignCount: 0, recentCampaigns: [] };
    }
}

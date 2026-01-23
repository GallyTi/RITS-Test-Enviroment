'use server';

import { prisma } from '@/lib/prisma';

export async function getRecentActivity() {
    const recentTests = await prisma.testCase.findMany({
        take: 50,
        orderBy: { updated_at: 'desc' },
        include: { updater: true }
    });
    return recentTests;
}

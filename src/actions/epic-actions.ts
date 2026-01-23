'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getEpics() {
    return await prisma.epic.findMany({ orderBy: { title: 'asc' } });
}

export async function createEpic(title: string, description: string) {
    await prisma.epic.create({
        data: { title, description, status: 'Active' }
    });
    revalidatePath('/epics');
}

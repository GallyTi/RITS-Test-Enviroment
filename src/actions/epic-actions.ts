'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { CreateEpicSchema } from '@/lib/schemas';

export async function getEpics() {
    return await prisma.epic.findMany({ orderBy: { title: 'asc' } });
}

export async function createEpic(title: string, description: string) {
    const validation = CreateEpicSchema.safeParse({ title, description });
    if (!validation.success) {
        throw new Error("Invalid input: " + validation.error.issues[0].message);
    }

    await prisma.epic.create({
        data: { title, description, status: 'Active' }
    });
    revalidatePath('/epics');
}

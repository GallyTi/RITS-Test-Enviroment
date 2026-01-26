'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { getSession } from './auth-actions';
import { redirect } from 'next/navigation';
import { TestCaseStatus } from '@/types';

export async function getTestCases(
    page: number = 1,
    limit: number = 10,
    search: string = '',
    status?: TestCaseStatus | 'All',
    category?: string
) {
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
        where.OR = [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } }
        ];
    }

    if (status && status !== 'All') {
        where.status = status;
    }

    if (category && category !== 'All') {
        where.category = category;
    }

    const [testCases, totalCount] = await Promise.all([
        prisma.testCase.findMany({
            where,
            orderBy: { updated_at: 'desc' },
            skip,
            take: limit,
            include: { steps: true }
        }),
        prisma.testCase.count({ where })
    ]);

    return { testCases, totalCount };
}

export async function getTestCaseStats() {
    const group = await prisma.testCase.groupBy({
        by: ['status'],
        _count: { status: true }
    });

    const stats = { passed: 0, failed: 0, inProgress: 0, total: 0 };
    group.forEach(g => {
        if (g.status === 'Passed') stats.passed = g._count.status;
        if (g.status === 'Failed') stats.failed = g._count.status;
        if (g.status === 'In Progress') stats.inProgress = g._count.status;
        stats.total += g._count.status;
    });

    return stats;
}

// ... existing actions (getTestCase, createTestCase, etc.) ...
export async function getTestCase(id: string) {
    const testCase = await prisma.testCase.findUnique({
        where: { id },
        include: {
            steps: {
                orderBy: { id: 'asc' },
                include: { assignee: true }
            },
            creator: true,
            updater: true,
            related_tests_source: { include: { target_test: true } },
            related_tests_target: { include: { source_test: true } }
        }
    });

    if (!testCase) return null;

    // Flatten related tests for easier UI consumption
    const relatedTests = [
        ...testCase.related_tests_source.map(r => r.target_test),
        ...testCase.related_tests_target.map(r => r.source_test)
    ];

    return { ...testCase, relatedTests };
}

import { CreateTestCaseSchema } from '@/lib/schemas';

export async function createTestCase(formData: FormData) {
    const session = await getSession();
    if (!session) return { error: "Unauthorized" };

    const rawData = {
        title: formData.get('title') as string,
        description: formData.get('description') as string,
        category: formData.get('category') as string,
        responsible: formData.get('responsible') as string,
    };

    const validation = CreateTestCaseSchema.safeParse(rawData);
    if (!validation.success) {
        return { error: "Invalid input: " + validation.error.issues[0].message };
    }

    const { title, description, category, responsible } = validation.data;

    const newTest = await prisma.testCase.create({
        data: {
            title,
            description,
            category,
            responsible,
            status: 'Not Started',
            created_by: session.id as string,
            updated_by: session.id as string
        }
    });

    revalidatePath('/');
    redirect(`/tests/${newTest.id}`);
}

export async function updateTestCase(id: string, data: any) {
    const session = await getSession();
    if (!session) return { error: "Unauthorized" };

    await prisma.testCase.update({
        where: { id },
        data: {
            ...data,
            updated_by: session.id,
        }
    });
    revalidatePath(`/tests/${id}`);
    revalidatePath('/');
}

export async function updateTestCaseStatus(id: string, status: string) {
    const session = await getSession();
    if (!session) return { error: "Unauthorized" };

    await prisma.testCase.update({
        where: { id },
        data: {
            status,
            updated_by: session.id as string,
        }
    });
    revalidatePath('/');
    revalidatePath(`/tests/${id}`);
    revalidatePath('/kanban');
}

export async function addStep(testCaseId: string, description: string, expectedResult: string) {
    const session = await getSession();
    if (!session) return { error: "Unauthorized" };

    await prisma.testStep.create({
        data: {
            test_case_id: testCaseId,
            description,
            expected_result: expectedResult,
            status: 'Not Started',
            updated_by: session.id as string
        }
    });
    revalidatePath(`/tests/${testCaseId}`);
}

export async function updateStep(stepId: number, data: any) {
    const session = await getSession();
    if (!session) return { error: "Unauthorized" };

    // Ak sa mení status, pridaj do histórie
    let historyUpdate = {};
    if (data.status) {
        const step = await prisma.testStep.findUnique({ where: { id: stepId } });
        const history = (step?.history as any[]) || [];
        history.unshift({
            timestamp: new Date().toISOString(),
            change: `Status changed to ${data.status}`,
            user: session.name || session.email
        });
        historyUpdate = { history };
    }

    await prisma.testStep.update({
        where: { id: stepId },
        data: {
            ...data,
            ...historyUpdate,
            updated_by: session.id
        }
    });

    // Recalculate Test Case status logic could go here

    revalidatePath(`/tests/${(await prisma.testStep.findUnique({where:{id: stepId}}))?.test_case_id}`);
}

export async function deleteStep(stepId: number) {
     const step = await prisma.testStep.findUnique({ where: { id: stepId } });
     if(step) {
         await prisma.testStep.delete({ where: { id: stepId } });
         revalidatePath(`/tests/${step.test_case_id}`);
     }
}

import { z } from 'zod';

export const LoginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
});

export const SignupSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    fullName: z.string().min(2),
});

export const CreateTestCaseSchema = z.object({
    title: z.string().min(3),
    description: z.string().optional(),
    category: z.string().optional(),
    responsible: z.string().min(2),
});

export const CreateEpicSchema = z.object({
    title: z.string().min(3),
    description: z.string().optional(),
});

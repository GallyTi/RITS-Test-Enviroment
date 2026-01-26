'use server';

import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { LoginSchema, SignupSchema } from '@/lib/schemas';

const SECRET_KEY = process.env.JWT_SECRET || 'your-secret-key-change-it-in-prod';
const key = new TextEncoder().encode(SECRET_KEY);

export async function login(formData: FormData) {
    const rawData = {
        email: formData.get('email') as string,
        password: formData.get('password') as string,
    };

    const validation = LoginSchema.safeParse(rawData);
    if (!validation.success) {
        return { error: "Invalid input" };
    }

    const { email, password } = validation.data;

    const user = await prisma.profile.findUnique({ where: { email } });

    if (!user || !user.password) {
        return { error: 'Invalid credentials' };
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
        return { error: 'Invalid credentials' };
    }

    // Create Session
    const session = await new SignJWT({ id: user.id, email: user.email, role: user.role, name: user.full_name })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('24h')
        .sign(key);

    (await cookies()).set('session', session, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
    });

    redirect('/');
}

export async function logout() {
    (await cookies()).delete('session');
    redirect('/login');
}

export async function getSession() {
    const session = (await cookies()).get('session')?.value;
    if (!session) return null;
    try {
        const { payload } = await jwtVerify(session, key);
        return payload;
    } catch (e) {
        return null;
    }
}

export async function signup(formData: FormData) {
    const rawData = {
        email: formData.get('email') as string,
        password: formData.get('password') as string,
        fullName: formData.get('fullName') as string,
    };

    const validation = SignupSchema.safeParse(rawData);
    if (!validation.success) {
        return { error: "Invalid input: " + validation.error.issues[0].message };
    }

    const { email, password, fullName } = validation.data;

    const existingUser = await prisma.profile.findUnique({ where: { email } });
    if (existingUser) return { error: 'User already exists' };

    const hashedPassword = await bcrypt.hash(password, 10);
    await prisma.profile.create({
        data: {
            email,
            password: hashedPassword,
            full_name: fullName,
            role: 'user'
        }
    });

    redirect('/login');
}

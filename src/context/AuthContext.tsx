// src/context/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { getSession, logout } from '@/actions/auth-actions';
import { useRouter } from 'next/navigation';

interface UserProfile {
    id: string;
    email: string;
    role: string;
    name?: string;
    full_name?: string; // mapping for compatibility
}

interface AuthContextType {
    user: UserProfile | null;
    profile: UserProfile | null; // For compatibility
    loading: boolean;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({ user: null, profile: null, loading: true, signOut: async () => {} });

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const checkSession = async () => {
            const session = await getSession();
            if (session) {
                const mappedUser = {
                    id: session.id as string,
                    email: session.email as string,
                    role: session.role as string,
                    name: session.name as string,
                    full_name: session.name as string,
                };
                setUser(mappedUser);
            }
            setLoading(false);
        };
        checkSession();
    }, []);

    const signOut = async () => {
        await logout();
        setUser(null);
        router.push('/login');
    };

    return (
        <AuthContext.Provider value={{ user, profile: user, loading, signOut }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

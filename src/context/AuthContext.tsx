// src/context/AuthContext.tsx
'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Session, User } from '@supabase/supabase-js';
import { UserProfile } from '@/types'; // Importujeme náš nový typ

interface AuthContextType {
    user: User | null;
    profile: UserProfile | null; // NOVÉ: Pridávame profil
    session: Session | null;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ 
    user: null, 
    profile: null, // NOVÉ
    session: null,
    loading: true 
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null); // NOVÉ
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSessionAndProfile = async () => {
            const { data: { session }, error } = await supabase.auth.getSession();
            if (error) {
                console.error("Error getting session:", error);
                setLoading(false);
                return;
            }

            setSession(session);
            const currentUser = session?.user;
            setUser(currentUser ?? null);

            if (currentUser) {
                // Ak máme používateľa, načítame jeho profil
                const { data: userProfile, error: profileError } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', currentUser.id)
                    .single();
                
                if (profileError) {
                    console.error("Error fetching profile:", profileError);
                } else {
                    setProfile(userProfile);
                }
            } else {
                setProfile(null);
            }
            setLoading(false);
        };

        fetchSessionAndProfile();

        const { data: authListener } = supabase.auth.onAuthStateChange(
            async (_event, session) => {
                setSession(session);
                const currentUser = session?.user;
                setUser(currentUser ?? null);

                if (currentUser) {
                    const { data: userProfile } = await supabase
                        .from('profiles')
                        .select('*')
                        .eq('id', currentUser.id)
                        .single();
                    setProfile(userProfile);
                } else {
                    setProfile(null);
                }
                setLoading(false);
            }
        );

        return () => {
            authListener.subscription.unsubscribe();
        };
    }, []);

    const value = { user, profile, session, loading };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
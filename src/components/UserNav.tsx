// src/components/UserNav.tsx
'use client';

import { useAuth } from "@/context/AuthContext";
import { Button } from "./ui/button";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { LogOut, Loader2 } from "lucide-react";

export default function UserNav() {
    // ZMENA: Získame aj 'profile'
    const { user, profile, loading } = useAuth();
    const router = useRouter();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    if (loading) {
        return (
            <div className="flex items-center space-x-4">
                <div className="h-5 w-24 bg-gray-200 rounded-md animate-pulse" />
                <Loader2 className="h-4 w-4 animate-spin" />
            </div>
        );
    }
    
    if (!user) return null;

    return (
        <div className="flex items-center space-x-4">
            {/* ZMENA: Zobrazujeme meno z profilu, s fallbackom na email */}
            <span className="text-sm font-medium text-gray-600">
                {profile?.full_name || user.email}
            </span>
            <Button variant="ghost" size="icon" onClick={handleLogout} title="Log Out">
                <LogOut className="h-4 w-4" />
            </Button>
        </div>
    );
}
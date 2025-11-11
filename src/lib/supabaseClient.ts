// src/lib/supabaseClient.ts
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

// Toto je správna funkcia pre klientské komponenty ('use client') v App Routeri.
// Tiež automaticky načíta premenné prostredia.
export const supabase = createClientComponentClient();
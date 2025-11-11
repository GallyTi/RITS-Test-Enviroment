// src/app/new-test/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/context/AuthContext'; // Potrebujeme vedieť, kto je prihlásený

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import { UserCombobox } from '@/components/UserCombobox';
import { UserProfile } from '@/types';


const TEST_CATEGORIES = ["DSC", "FIN", "IMM", "MDM", "OCI", "REP", "SOP", "WET"];

export default function NewTestPage() {
    const { user, profile } = useAuth(); // Získame aktuálneho používateľa
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [responsible, setResponsible] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [category, setCategory] = useState('');

    const [allProfiles, setAllProfiles] = useState<UserProfile[]>([]);

    // Predvyplníme pole "Responsible" menom prihláseného používateľa
    // V reálnej aplikácii by sme mali profil s celým menom, zatiaľ použijeme email
    useEffect(() => {
        const fetchProfiles = async () => {
            const { data, error } = await supabase.from('profiles').select('*');
            if (data) {
                setAllProfiles(data);
            }
        };
        fetchProfiles();
    }, []);

    useEffect(() => {
        if (profile) {
            setResponsible(profile.full_name || '');
        }
    }, [profile]);

    const handleCreateTest = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        if (!user) { // Bezpečnostná kontrola
            setError("You must be logged in to create a test.");
            return;
        }

        if (!title || !responsible) {
            setError("Title and Responsible fields are required.");
            setIsSubmitting(false);
            return;
        }

        const { data, error } = await supabase
            .from('test_cases')
            .insert({
                title,
                description,
                responsible,
                category: category || null, // Pridáme null ako fallback
                created_by: user.id,
            })
            .select() // Dôležité: chceme naspäť dáta, ktoré sme vložili
            .single(); // Očakávame presne jeden nový záznam

        if (error) {
            setError(error.message);
            setIsSubmitting(false);
        } else if (data) {
            // Po úspešnom vytvorení presmerujeme na detail nového testu
            router.push(`/tests/${data.id}`);
        }
    };

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-2xl">
            <div className="mb-6">
                <Link href="/"><Button variant="outline"><ArrowLeft className="mr-2 h-4 w-4" />Back to Dashboard</Button></Link>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Create a New Test Case</CardTitle>
                    <CardDescription>Fill in the details below to create a new test scenario.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleCreateTest} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="title">Test Case Title</Label>
                            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="category">Category</Label>
                            <Select onValueChange={setCategory} required>
                                <SelectTrigger id="category">
                                    <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {TEST_CATEGORIES.map(cat => (
                                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="responsible">Responsible</Label>
                            <UserCombobox 
                                profiles={allProfiles}
                                value={responsible}
                                onValueChange={setResponsible}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
                        </div>
                                                
                        {error && <p className="text-sm text-destructive">{error}</p>}
                        
                        <Button type="submit" disabled={isSubmitting} className="w-full">
                            {isSubmitting ? 'Creating...' : 'Create Test Case'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
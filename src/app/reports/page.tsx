'use client';

import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState } from "react";
import { TestCase, UserProfile } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDistanceToNow } from 'date-fns';
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ReportsPage() {
    const [latestChanges, setLatestChanges] = useState<TestCase[]>([]);
    const [profiles, setProfiles] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const { data: testData, error: testError } = await supabase
                .from('test_cases')
                .select('*')
                .order('updated_at', { ascending: false })
                .limit(50);

            const { data: profileData, error: profileError } = await supabase
                .from('profiles')
                .select('*');

            if (testError) console.error("Error fetching tests:", testError);
            if (profileError) console.error("Error fetching profiles:", profileError);

            if (testData) setLatestChanges(testData);
            if (profileData) setProfiles(profileData);
            setLoading(false);
        };

        fetchData();
    }, []);

    const findProfileName = (id: string | null) => {
        if (!id) return 'Unknown';
        return profiles.find(p => p.id === id)?.full_name || id;
    };

    return (
        <main className="container mx-auto p-4 md:p-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold tracking-tight">Reports & Activity</h1>
                <Link href="/"><Button variant="outline">Back to Dashboard</Button></Link>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Last Changes</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Test Case</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Updated By</TableHead>
                                    <TableHead>Time</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow><TableCell colSpan={4} className="text-center h-24">Loading...</TableCell></TableRow>
                                ) : latestChanges.length > 0 ? (
                                    latestChanges.map((test) => (
                                        <TableRow key={test.id}>
                                            <TableCell className="font-medium">
                                                <Link href={`/tests/${test.id}`} className="hover:underline">
                                                    {test.title}
                                                </Link>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={test.status === 'Failed' ? 'destructive' : test.status === 'Passed' ? 'default' : 'secondary'}>
                                                    {test.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{findProfileName(test.updated_by)}</TableCell>
                                            <TableCell className="text-muted-foreground text-sm">
                                                {test.updated_at ? formatDistanceToNow(new Date(test.updated_at), { addSuffix: true }) : '-'}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow><TableCell colSpan={4} className="text-center h-24">No recent changes found.</TableCell></TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </main>
    );
}

'use client';

// import { supabase } from "@/lib/supabaseClient";
import { getRecentActivity } from "@/actions/report-actions";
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
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const data = await getRecentActivity();
            if (data) setLatestChanges(data as any);
            setLoading(false);
        };

        fetchData();
    }, []);

    // const findProfileName = (id: string | null) => {
    //     if (!id) return 'Unknown';
    //     // If profile was fetched in include: { updater: true }, we can access it directly if we mapped the type correctly
    //     // For now, simple fallback
    //     return id;
    // };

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
                                    latestChanges.map((test: any) => (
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
                                            <TableCell>{test.updater?.full_name || test.updated_by}</TableCell>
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

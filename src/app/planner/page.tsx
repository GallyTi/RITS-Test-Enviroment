'use client';

import { useState, useEffect } from "react";
// import { supabase } from "@/lib/supabaseClient";
import { getTestCases } from "@/actions/test-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TestCase } from "@/types";
import { format, parseISO, isSameDay, addDays } from "date-fns";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default function PlannerPage() {
    const [tests, setTests] = useState<TestCase[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const data = await getTestCases();
            if (data) setTests(data.filter((t: any) => t.date_completed) as any);
            setLoading(false);
        };
        fetchData();
    }, []);

    // Simple grouping: Past, Today, Future (based on date_completed which acts as a "Scheduled/Completed" date here for demo)

    // Group tests by date string
    const grouped: Record<string, TestCase[]> = {};
    tests.forEach(test => {
        if (!test.dateCompleted) return;
        const dateKey = format(parseISO(test.dateCompleted), 'yyyy-MM-dd');
        if (!grouped[dateKey]) grouped[dateKey] = [];
        grouped[dateKey].push(test);
    });

    const sortedDates = Object.keys(grouped).sort();

    return (
        <main className="container mx-auto p-4 md:p-8 space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Project Planner</h1>
                <p className="text-muted-foreground">Timeline of test execution.</p>
            </div>

            {loading ? (
                <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
            ) : (
                <div className="space-y-8">
                    {sortedDates.length > 0 ? sortedDates.map(date => (
                        <div key={date} className="relative pl-6 border-l-2 border-muted pb-4">
                            <div className="absolute -left-[9px] top-0 h-4 w-4 rounded-full bg-primary" />
                            <h3 className="text-lg font-semibold mb-2">{format(parseISO(date), 'EEEE, MMMM do, yyyy')}</h3>
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                {grouped[date].map(test => (
                                    <Card key={test.id} className="hover:bg-muted/50 transition-colors">
                                        <CardHeader className="p-4 pb-2">
                                            <CardTitle className="text-base"><Link href={`/tests/${test.id}`} className="hover:underline">{test.title}</Link></CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-4 pt-0">
                                            <div className="flex justify-between items-center text-sm text-muted-foreground">
                                                <span>{test.responsible}</span>
                                                <Badge variant={test.status === 'Failed' ? 'destructive' : 'default'}>{test.status}</Badge>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )) : (
                        <p className="text-muted-foreground text-center">No scheduled tests found.</p>
                    )}
                </div>
            )}
        </main>
    );
}

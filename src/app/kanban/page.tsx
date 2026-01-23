'use client';

import { useState, useEffect } from "react";
// import { supabase } from "@/lib/supabaseClient";
import { getTestCases } from "@/actions/test-actions";
import { TestCase, TestCaseStatus } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import Link from "next/link";

const COLUMNS: { id: TestCaseStatus; label: string }[] = [
    { id: 'Not Started', label: 'Not Started' },
    { id: 'In Progress', label: 'In Progress' },
    { id: 'Passed', label: 'Passed' },
    { id: 'Failed', label: 'Failed' },
];

export default function KanbanPage() {
    const [tests, setTests] = useState<TestCase[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTests = async () => {
            setLoading(true);
            const data = await getTestCases();
            if (data) setTests(data as any);
            setLoading(false);
        };
        fetchTests();
    }, []);

    return (
        <main className="container mx-auto p-4 md:p-8 h-[calc(100vh-4rem)] flex flex-col">
             <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight">Demand Manager (Kanban)</h1>
                <p className="text-muted-foreground">Visual overview of test progress.</p>
            </div>

            {loading ? (
                <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
            ) : (
                <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 overflow-x-auto pb-4">
                    {COLUMNS.map(col => (
                        <div key={col.id} className="flex flex-col bg-muted/30 rounded-lg border p-2 h-full min-w-[280px]">
                            <div className="flex items-center justify-between p-2 mb-2 font-semibold">
                                <span>{col.label}</span>
                                <Badge variant="secondary">{tests.filter(t => t.status === col.id).length}</Badge>
                            </div>
                            <div className="flex-1 overflow-y-auto space-y-2 p-1">
                                {tests.filter(t => t.status === col.id).map(test => (
                                    <Card key={test.id} className="cursor-pointer hover:shadow-md transition-shadow">
                                        <CardContent className="p-3">
                                            <Link href={`/tests/${test.id}`} className="block">
                                                <p className="font-medium text-sm mb-2 line-clamp-2">{test.title}</p>
                                                <div className="flex justify-between items-center text-xs text-muted-foreground">
                                                    <span>{test.responsible}</span>
                                                    {test.category && <Badge variant="outline" className="text-[10px] h-5">{test.category}</Badge>}
                                                </div>
                                            </Link>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </main>
    );
}

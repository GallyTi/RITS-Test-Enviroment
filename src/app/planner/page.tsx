'use client';

import { useState, useEffect } from "react";
import { getTestCases, updateTestCase } from "@/actions/test-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TestCase } from "@/types";
import { format, parseISO } from "date-fns";
import { Loader2, CalendarIcon } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar"; // Assuming shadcn Calendar exists or use input type=date
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

// If shadcn calendar is not installed, fallback to native input
function DatePicker({ date, setDate }: { date: Date | undefined, setDate: (d: Date | undefined) => void }) {
    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    variant={"outline"}
                    className={cn(
                        "w-[280px] justify-start text-left font-normal",
                        !date && "text-muted-foreground"
                    )}
                >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
                <div className="p-4 bg-background border rounded-md shadow-md">
                     {/* Fallback simple input if Calendar component not fully set up in previous steps */}
                     <input
                        type="date"
                        className="p-2 border rounded"
                        value={date ? format(date, 'yyyy-MM-dd') : ''}
                        onChange={(e) => setDate(e.target.valueAsDate || undefined)}
                     />
                </div>
            </PopoverContent>
        </Popover>
    );
}

export default function PlannerPage() {
    const [tests, setTests] = useState<TestCase[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedTest, setSelectedTest] = useState<TestCase | null>(null);
    const [newDate, setNewDate] = useState<Date | undefined>(undefined);

    const fetchData = async () => {
        setLoading(true);
        const { testCases } = await getTestCases(1, 1000);
        // Filter tests that HAVE a date for the planner view, OR show all in a "Backlog" section?
        // Current requirement: Timeline view. So we need dates.
        const formatted = testCases.filter((t: any) => t.date_completed).map((t: any) => ({
            ...t,
            dateCompleted: t.date_completed?.toISOString(),
        }));
        setTests(formatted as any);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleUpdateDate = async () => {
        if (!selectedTest || !newDate) return;

        await updateTestCase(selectedTest.id, { date_completed: newDate });
        toast.success("Date updated");
        setSelectedTest(null);
        fetchData();
    };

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
                <p className="text-muted-foreground">Timeline of scheduled tests. Click a test to reschedule.</p>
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
                                    <Card key={test.id} className="hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => { setSelectedTest(test); setNewDate(parseISO(test.dateCompleted!)); }}>
                                        <CardHeader className="p-4 pb-2">
                                            <CardTitle className="text-base">{test.title}</CardTitle>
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

            <Dialog open={!!selectedTest} onOpenChange={(open) => !open && setSelectedTest(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reschedule Test</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        <p className="mb-4 font-medium">{selectedTest?.title}</p>
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium">Select New Date</label>
                            <input
                                type="date"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={newDate ? format(newDate, 'yyyy-MM-dd') : ''}
                                onChange={(e) => setNewDate(e.target.valueAsDate || undefined)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setSelectedTest(null)}>Cancel</Button>
                        <Button onClick={handleUpdateDate}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </main>
    );
}

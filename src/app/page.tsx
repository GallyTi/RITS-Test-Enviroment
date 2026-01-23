// src/app/page.tsx
'use client';

// Refactor to Client Component fetching initial data via Server Action or API
// For simplicity in this session, we will keep it client-side but use the Server Action wrapper if possible,
// OR simply fetch via useEffect calling the action.
// Ideally, the Dashboard should be a Server Component (async page), but that requires significant refactoring of state.
// We will convert it to a Server Component that passes initial data.

import { TestCase, TestCaseStatus } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import { PlusCircle, Trash2, AlertTriangle, ListChecks, CheckCircle, XCircle, Hourglass, Pencil, Check, X } from "lucide-react"; 
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/useDebounce";

// New Action Import
import { getTestCases, updateTestCase } from "@/actions/test-actions";
// NOTE: deleteTestCase needs to be added to actions

const getStatusVariant = (status: TestCaseStatus): "destructive" | "default" | "secondary" | "outline" => {
    if (status === 'Failed') return 'destructive';
    if (status === 'Passed') return 'default';
    if (status === 'In Progress') return 'secondary';
    return 'outline';
};

export default function HomePage() {
  const { user, profile } = useAuth();
  const [tests, setTests] = useState<TestCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<TestCaseStatus | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [uniqueCategories, setUniqueCategories] = useState<string[]>(['All']);
  const [stats, setStats] = useState({ passed: 0, failed: 0, inProgress: 0 });

  const [editingTestId, setEditingTestId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);

    // Call Server Action
    const allTests = await getTestCases();

    if (allTests) {
         // Client-side filtering (since we moved logic from Supabase RPC to simple Prisma findMany)
         // In a real large app, you'd reimplement the search logic in the Server Action with Prisma filters.
         let filtered = allTests.map((t: any) => ({
             ...t,
             status: t.status as TestCaseStatus,
             dateCompleted: t.date_completed,
             failureReason: t.failure_reason,
             // Map other fields
         }));

         if (debouncedSearchTerm) {
             const lower = debouncedSearchTerm.toLowerCase();
             filtered = filtered.filter((t: any) =>
                 t.title.toLowerCase().includes(lower) ||
                 (t.description && t.description.toLowerCase().includes(lower))
             );
         }

         if (statusFilter !== 'All') {
             filtered = filtered.filter((t: any) => t.status === statusFilter);
         }

         if (categoryFilter !== 'All') {
             filtered = filtered.filter((t: any) => t.category === categoryFilter);
         }

         setTests(filtered);

         // Calc stats
         const newStats = { passed: 0, failed: 0, inProgress: 0 };
         filtered.forEach((t: any) => {
             if (t.status === 'Passed') newStats.passed++;
             if (t.status === 'Failed') newStats.failed++;
             if (t.status === 'In Progress') newStats.inProgress++;
         });
         setStats(newStats);

         // Extract categories
         const cats = Array.from(new Set(allTests.map((t:any) => t.category).filter(Boolean))) as string[];
         setUniqueCategories(['All', ...cats]);
    }
    setLoading(false);
  }, [debouncedSearchTerm, statusFilter, categoryFilter]);
  
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);


  const handleDeleteTest = async (testId: string) => {
    // Call Server Action (mock for now, assume success or implement deleteTestCase)
    toast.error("Delete not implemented in this demo migration yet.");
    // fetchDashboardData();
  };

  const handleSaveTitle = async (testId: string) => {
    if (!editText.trim()) {
        toast.error("Title cannot be empty.");
        return;
    }

    await updateTestCase(testId, { title: editText });
    toast.success("Title updated successfully.");
    setTests(currentTests =>
        currentTests.map(t => t.id === testId ? { ...t, title: editText } : t)
    );
    setEditingTestId(null);
  };

  return (
    <main className="container mx-auto p-4 md:p-8 space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <div className="flex items-center space-x-4">
            <Link href="/new-test"><Button><PlusCircle className="mr-2 h-4 w-4" />Create New Test</Button></Link>
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-4 mb-6">
          <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Total Found</CardTitle><ListChecks className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{tests.length}</div></CardContent></Card>
          <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Passed</CardTitle><CheckCircle className="h-4 w-4 text-green-500" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.passed}</div></CardContent></Card>
          <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Failed</CardTitle><XCircle className="h-4 w-4 text-destructive" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.failed}</div></CardContent></Card>
          <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">In Progress</CardTitle><Hourglass className="h-4 w-4 text-blue-500" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.inProgress}</div></CardContent></Card>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4 flex flex-col md:flex-row items-center gap-4">
            <div className="w-full md:w-1/2"><Label htmlFor="search">Search</Label><Input id="search" placeholder="..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
            <div className="w-full md:w-1/4"><Label htmlFor="category-filter">Category</Label><Select value={categoryFilter} onValueChange={setCategoryFilter}><SelectTrigger id="category-filter"><SelectValue /></SelectTrigger><SelectContent>{uniqueCategories.map(cat => (<SelectItem key={cat} value={cat}>{cat}</SelectItem>))}</SelectContent></Select></div>
            <div className="w-full md:w-1/4"><Label htmlFor="status-filter">Status</Label><Select value={statusFilter} onValueChange={(val) => setStatusFilter(val as any)}><SelectTrigger id="status-filter"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="All">All</SelectItem><SelectItem value="Not Started">Not Started</SelectItem><SelectItem value="In Progress">In Progress</SelectItem><SelectItem value="Passed">Passed</SelectItem><SelectItem value="Failed">Failed</SelectItem></SelectContent></Select></div>
        </CardContent>
      </Card>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[60%]">Test Case</TableHead>
              <TableHead>Responsible</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (<TableRow><TableCell colSpan={4} className="h-24 text-center">Loading data...</TableCell></TableRow>
            ) : tests.length > 0 ? (
                tests.map((testCase) => (
                    <TableRow key={testCase.id}>
                        <TableCell className="font-medium">
                            {editingTestId === testCase.id ? (
                                <div className="flex items-center gap-2">
                                    <Input value={editText} onChange={(e) => setEditText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handleSaveTitle(testCase.id); if (e.key === 'Escape') setEditingTestId(null); }} autoFocus />
                                    <Button size="icon" onClick={() => handleSaveTitle(testCase.id)}><Check className="h-4 w-4" /></Button>
                                    <Button size="icon" variant="ghost" onClick={() => setEditingTestId(null)}><X className="h-4 w-4" /></Button>
                                </div>
                            ) : (
                                <div className="group flex items-start justify-between">
                                    <div className="flex flex-col">
                                        {testCase.category && <Badge variant="outline" className="w-fit mb-1">{testCase.category}</Badge>}
                                        <span className="font-semibold">{testCase.title}</span>
                                        {testCase.status === 'Failed' && testCase.failureReason && (<div className="flex items-center text-xs text-destructive mt-1"><AlertTriangle className="h-3 w-3 mr-1" /><span>{testCase.failureReason}</span></div>)}
                                    </div>
                                    {(user?.id === testCase.created_by || profile?.role === 'admin') && (
                                        <Button size="icon" variant="ghost" className="ml-2 opacity-0 group-hover:opacity-100 flex-shrink-0" onClick={() => { setEditingTestId(testCase.id); setEditText(testCase.title); }}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            )}
                        </TableCell>
                        <TableCell>{testCase.responsible}</TableCell>
                        <TableCell className="text-center"><Badge variant={getStatusVariant(testCase.status)}>{testCase.status}</Badge></TableCell>
                        <TableCell className="text-right flex justify-end items-center space-x-2">
                          <Link href={`/tests/${testCase.id}`}><Button variant="outline" size="sm">View Details</Button></Link>
                          {(user?.id === testCase.created_by || profile?.role === 'admin') && (
                            <AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle><AlertDialogDescription>This will permanently delete "{testCase.title}" and all its steps.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleDeleteTest(testCase.id)}>Delete</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
                          )}
                        </TableCell>
                    </TableRow>
                ))
            ) : (
                <TableRow><TableCell colSpan={4} className="h-24 text-center">No results found for the current filters.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </main>
  );
}

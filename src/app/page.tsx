'use client';

import { TestCase, TestCaseStatus } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import UserNav from "@/components/UserNav"; 
import { PlusCircle, Trash2, AlertTriangle, ListChecks, CheckCircle, XCircle, Hourglass, Pencil, Check, X } from "lucide-react"; 
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/useDebounce";

const ITEMS_PER_PAGE = 10;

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
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [uniqueCategories, setUniqueCategories] = useState<string[]>(['All']);
  const [stats, setStats] = useState({ passed: 0, failed: 0, inProgress: 0 });

  const [editingTestId, setEditingTestId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);

    const testsPromise = supabase.rpc('search_test_cases', {
        search_term: debouncedSearchTerm,
        status_filter: statusFilter,
        category_filter: categoryFilter,
        page_number: currentPage,
        page_size: ITEMS_PER_PAGE
    });

    const statsPromise = supabase.rpc('get_test_case_stats', {
        search_term: debouncedSearchTerm,
        category_filter: categoryFilter
    });
    
    const [{ data: testsData, error: testsError }, { data: statsData, error: statsError }] = await Promise.all([testsPromise, statsPromise]);

    if (testsError || statsError) {
        console.error('Error fetching data:', testsError || statsError);
        toast.error("Failed to load dashboard data.");
    } else {
        if (testsData && testsData.length > 0) {
            const formattedData: TestCase[] = testsData.map((tc: TestCase) => ({
                id: tc.id, title: tc.title, description: tc.description, responsible: tc.responsible,
                status: tc.status as TestCaseStatus, dateCompleted: tc.dateCompleted, category: tc.category,
                failureReason: tc.failureReason, updated_at: tc.updated_at, updated_by: tc.updated_by,
                created_by: tc.created_by, steps: []
            }));
            setTests(formattedData);
            setTotalCount(testsData[0].total_count || 0);
        } else {
            setTests([]);
            setTotalCount(0);
        }

        const newStats = { passed: 0, failed: 0, inProgress: 0 };
        (statsData || []).forEach((stat: { status: string; count: number; }) => {
            if (stat.status === 'Passed') newStats.passed = stat.count;
            if (stat.status === 'Failed') newStats.failed = stat.count;
            if (stat.status === 'In Progress') newStats.inProgress = stat.count;
        });
        setStats(newStats);
    }
    setLoading(false);
  }, [debouncedSearchTerm, statusFilter, categoryFilter, currentPage]);
  
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    const fetchCategories = async () => {
        const { data } = await supabase.from('test_cases').select('category');
        if (data) {
            const categories = data.map(item => item.category).filter(Boolean);
            setUniqueCategories(['All', ...Array.from(new Set(categories as string[]))]);
        }
    };
    fetchCategories();
  }, []);

  const handleDeleteTest = async (testId: string) => {
    const { error } = await supabase.from('test_cases').delete().eq('id', testId);
    if (error) toast.error("Error deleting test case.");
    else {
        toast.success("Test case deleted successfully.");
        fetchDashboardData();
    }
  };

  const handleSaveTitle = async (testId: string) => {
    if (!editText.trim()) {
        toast.error("Title cannot be empty.");
        return;
    }

    const { error } = await supabase
        .from('test_cases')
        .update({ title: editText, updated_by: user!.id })
        .eq('id', testId);

    if (error) {
        toast.error("Failed to update title.");
        console.error(error);
    } else {
        toast.success("Title updated successfully.");
        setTests(currentTests => 
            currentTests.map(t => t.id === testId ? { ...t, title: editText } : t)
        );
        setEditingTestId(null);
    }
  };

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  return (
    <main className="container mx-auto p-4 md:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Test Scenarios Dashboard</h1>
        <div className="flex items-center space-x-4">
            <Link href="/new-test"><Button><PlusCircle className="mr-2 h-4 w-4" />Create New Test</Button></Link>
            <UserNav />
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-4 mb-6">
          <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Total Found</CardTitle><ListChecks className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{totalCount}</div></CardContent></Card>
          {(statusFilter === 'All' || statusFilter === 'Passed') && (<Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Passed</CardTitle><CheckCircle className="h-4 w-4 text-green-500" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.passed}</div></CardContent></Card>)}
          {(statusFilter === 'All' || statusFilter === 'Failed') && (<Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Failed</CardTitle><XCircle className="h-4 w-4 text-destructive" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.failed}</div></CardContent></Card>)}
          {(statusFilter === 'All' || statusFilter === 'In Progress') && (<Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">In Progress</CardTitle><Hourglass className="h-4 w-4 text-blue-500" /></CardHeader><CardContent><div className="text-2xl font-bold">{stats.inProgress}</div></CardContent></Card>)}
      </div>

      <Card className="mb-6">
        <CardContent className="p-4 flex flex-col md:flex-row items-center gap-4">
            <div className="w-full md:w-1/2"><Label htmlFor="search">Search (in Title, Desc, Steps)</Label><Input id="search" placeholder="..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
            <div className="w-full md:w-1/4"><Label htmlFor="category-filter">Category</Label><Select value={categoryFilter} onValueChange={setCategoryFilter}><SelectTrigger id="category-filter"><SelectValue /></SelectTrigger><SelectContent>{uniqueCategories.map(cat => (<SelectItem key={cat} value={cat}>{cat}</SelectItem>))}</SelectContent></Select></div>
            <div className="w-full md:w-1/4"><Label htmlFor="status-filter">Status</Label><Select value={statusFilter} onValueChange={(val: TestCaseStatus | 'All') => setStatusFilter(val)}><SelectTrigger id="status-filter"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="All">All</SelectItem><SelectItem value="Not Started">Not Started</SelectItem><SelectItem value="In Progress">In Progress</SelectItem><SelectItem value="Passed">Passed</SelectItem><SelectItem value="Failed">Failed</SelectItem></SelectContent></Select></div>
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
                            <AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle><AlertDialogDescription>This will permanently delete &quot;{testCase.title}&quot; and all its steps.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleDeleteTest(testCase.id)}>Delete</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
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
      
      <div className="flex items-center justify-between space-x-2 py-4">
          <div className="text-sm text-muted-foreground">Page {currentPage} of {totalPages} ({totalCount} items)</div>
          <Pagination>
              <PaginationContent>
                  <PaginationItem><PaginationPrevious onClick={() => setCurrentPage(p => Math.max(1, p - 1))} className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''} /></PaginationItem>
                  <PaginationItem><PaginationNext onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} className={currentPage >= totalPages ? 'pointer-events-none opacity-50' : ''} /></PaginationItem>
              </PaginationContent>
          </Pagination>
      </div>
    </main>
  );
}
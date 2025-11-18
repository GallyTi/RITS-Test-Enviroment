'use client';

import { TestCase, TestCaseStatus, TestStep, TestStepStatus, StepComment, UserProfile } from "@/types";
import { notFound, useRouter, useParams } from "next/navigation";
import { useState, useEffect, Fragment, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/context/AuthContext";
import { v4 as uuidv4 } from 'uuid';
import { formatDistanceToNow } from 'date-fns';
import { $getRoot, EditorState } from 'lexical';

import { Clock, ChevronDown, Image as ImageIcon, ZoomIn, Printer, PlusCircle, Trash2, Upload, Send, X, Pencil, Check, Copy, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { toast } from "sonner";
import { UserCombobox } from "@/components/UserCombobox";
import Editor from '@/components/lexical-editor/Editor';
import Viewer from '@/components/lexical-editor/Viewer';

const calculateTestCaseStatus = (steps: TestStep[]): TestCaseStatus => {
    if (steps.some(s => s.status === 'Failed - Blocked')) return 'Failed - Blocked';
    if (steps.some(s => s.status === 'Failed - Awaiting Retest')) return 'Failed - Awaiting Retest';
    if (steps.some(s => s.status === 'Failed')) return 'Failed';
    if (steps.every(s => s.status === 'Passed')) return 'Passed';
    if (steps.every(s => s.status === 'Not Started')) return 'Not Started';
    if (steps.some(s => s.status !== 'Not Started')) return 'In Progress';
    return 'Not Started'; // Fallback
};

export default function TestDetailPage() {
    const { user, profile } = useAuth();
    const router = useRouter();
    const params = useParams();
    const testId = params.id as string;
    const [testCase, setTestCase] = useState<TestCase | null>(null);
    const [steps, setSteps] = useState<TestStep[]>([]);
    const [loading, setLoading] = useState(true);
    const [allProfiles, setAllProfiles] = useState<UserProfile[]>([]);
    const [expandedStepId, setExpandedStepId] = useState<number | null>(null);
    const [newComment, setNewComment] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [newStepData, setNewStepData] = useState({ description: '', expectedResult: '' });
    const [isAddStepDialogOpen, setIsAddStepDialogOpen] = useState(false);
    const [editingHeaderField, setEditingHeaderField] = useState<'title' | 'description' | 'responsible' | null>(null);
    const [headerEditText, setHeaderEditText] = useState('');
    const [editingStep, setEditingStep] = useState<{ id: number; field: 'description' | 'expectedResult' } | null>(null);
    const [editText, setEditText] = useState('');
    const [editorStateJSON, setEditorStateJSON] = useState<string | undefined>(undefined);

    const findProfileNameById = (id: string | null): string => {
        if (!id) return 'Unknown';
        return allProfiles.find(p => p.id === id)?.full_name || 'Unknown User';
    };

    const fetchTestData = useCallback(async () => {
        if (!testId) return;
        setLoading(true);
        const testDataPromise = supabase.from('test_cases').select(`*, test_steps ( * )`).eq('id', testId).single();
        const profilesPromise = supabase.from('profiles').select('*');
        const [{ data: testData, error: testError }, { data: profilesData, error: profilesError }] = await Promise.all([testDataPromise, profilesPromise]);

        if (testError) { console.error("Error fetching test data:", testError); return notFound(); }
        if (profilesError) { console.error("Error fetching profiles:", profilesError); }
        
        setAllProfiles(profilesData || []);
        
        const formattedSteps: TestStep[] = (testData.test_steps || []).map((step: TestStep): TestStep => {
            return {
                id: step.id, description: step.description, expectedResult: step.expectedResult, status: step.status,
                comments: step.comments, imageGallery: step.imageGallery, history: step.history,
                assignee_id: step.assignee_id, updated_at: step.updated_at, updated_by: step.updated_by,
                description_json: step.description_json, expected_result_json: step.expected_result_json
            };
        }).sort((a: { id: number; }, b: { id: number; }) => a.id - b.id);


        const formattedTestCase: TestCase = {
            id: testData.id, title: testData.title, description: testData.description, responsible: testData.responsible,
            status: testData.status, dateCompleted: testData.dateCompleted, steps: formattedSteps,
            category: testData.category, failureReason: testData.failureReason,
            retest_required: testData.retest_required,
            failed_responsible: testData.failed_responsible,
            inprogress_responsible: testData.inprogress_responsible,
            updated_at: testData.updated_at, updated_by: testData.updated_by, created_by: testData.created_by,
            description_json: null
        };
        
        setTestCase(formattedTestCase);
        setSteps(formattedTestCase.steps);
        setLoading(false);
    }, [testId]);

    useEffect(() => { if (testId) fetchTestData(); }, [testId, fetchTestData]);

    const addHistoryEntry = async (stepId: number, changeText: string) => {
        if (!user || !profile) return;

        const { data: step, error } = await supabase
            .from('test_steps')
            .select('history')
            .eq('id', stepId)
            .single();

        if (error || !step) {
            console.error("Failed to fetch step for history update:", error);
            return;
        }

        const newHistoryEntry = {
            timestamp: new Date().toISOString(),
            change: changeText,
            user: profile.full_name || user.email || 'Unknown',
        };

        const updatedHistory = [newHistoryEntry, ...(step.history || [])];

        await supabase
            .from('test_steps')
            .update({ history: updatedHistory, updated_by: user.id })
            .eq('id', stepId);
    };
    
    const handleSaveHeaderField = async (field: 'title' | 'description' | 'responsible') => {
        if (!headerEditText.trim() && field === 'title') {
            toast.error("Title cannot be empty.");
            return;
        }

        const updateData: { [key: string]: string | null } = { updated_by: user!.id };
        
        if (field === 'description') {
            updateData['description'] = headerEditText;
            updateData['description_json'] = editorStateJSON ? JSON.parse(editorStateJSON) : null;
        } else {
            updateData[field] = headerEditText;
        }

        const { error } = await supabase
            .from('test_cases')
            .update(updateData)
            .eq('id', testId);

        if (error) {
            toast.error(`Failed to update ${field}.`);
            console.error(error);
        } else {
            toast.success(`Test case ${field} updated.`);
            setEditingHeaderField(null);
            await fetchTestData();
        }
    };

    const handleSaveStepField = async (stepId: number, field: 'description' | 'expectedResult') => {
        const dbField = field === 'expectedResult' ? 'expected_result' : field;
        const jsonField = `${dbField}_json`;
        
        const { error } = await supabase.from('test_steps').update({ [dbField]: editText, [jsonField]: editorStateJSON ? JSON.parse(editorStateJSON) : null, updated_by: user!.id }).eq('id', stepId);
        if (error) {
            toast.error("Failed to update test step.");
        } else {
            const fieldName = field === 'description' ? 'Description' : 'Expected Result';
            await addHistoryEntry(stepId, `${fieldName} was updated.`);
            toast.success("Test step updated successfully.");
            setEditingStep(null);
            await fetchTestData();
        }
    };

    const handleAssigneeChange = async (stepId: number, newAssigneeId: string | null) => {
        if (!user) return;
        const { error } = await supabase.from('test_steps').update({ assignee_id: newAssigneeId, updated_by: user.id }).eq('id', stepId);
        if (error) {
            toast.error("Error updating assignee.");
        } else {
            const assigneeName = newAssigneeId ? findProfileNameById(newAssigneeId) : 'nobody';
            await addHistoryEntry(stepId, `Assignee changed to ${assigneeName}.`);
            toast.success("Assignee updated.");
            await fetchTestData();
        }
    };

    const handleStatusChange = async (stepId: number, newStatus: TestStepStatus) => {
        const originalSteps = [...steps];
        const stepToUpdate = steps.find(s => s.id === stepId)!;
        const newHistoryEntry = { timestamp: new Date().toISOString(), change: `Status changed from '${stepToUpdate.status}' to '${newStatus}'`, user: profile?.full_name || user?.email || 'Unknown' };
        const updatedHistory = [newHistoryEntry, ...(stepToUpdate.history || [])];
        const updatedSteps = steps.map(s => s.id === stepId ? { ...s, status: newStatus, history: updatedHistory, updated_by: user!.id, updated_at: new Date().toISOString() } : s );
        const newTestCaseStatus = calculateTestCaseStatus(updatedSteps);
        let failureReason: string | null = null;
        if (newTestCaseStatus === 'Failed') {
            const firstFailedStep = updatedSteps.find(step => step.status === 'Failed');
            if (firstFailedStep) { failureReason = `Failed at step #${updatedSteps.indexOf(firstFailedStep) + 1}: ${firstFailedStep.description}`; }
        }
        setSteps(updatedSteps);
        setTestCase(prev => prev ? {...prev, status: newTestCaseStatus, failureReason: failureReason } : null);
        const stepUpdatePromise = supabase.from('test_steps').update({ status: newStatus, history: updatedHistory, updated_by: user!.id }).eq('id', stepId);
        const caseUpdatePromise = supabase.from('test_cases').update({ status: newTestCaseStatus, failure_reason: failureReason, updated_by: user!.id }).eq('id', testCase!.id);
        const [stepResult, caseResult] = await Promise.all([stepUpdatePromise, caseUpdatePromise]);
        if (stepResult.error || caseResult.error) {
            console.error("Failed to update status in DB:", stepResult.error || caseResult.error);
            setSteps(originalSteps);
            setTestCase(prev => prev ? {...prev, status: calculateTestCaseStatus(originalSteps)} : null);
            toast.error("Failed to save status change.");
        }
    };

    const handleAddNewStep = async () => {
        if (!newStepData.description || !newStepData.expectedResult) {
            alert("Please fill in both description and expected result.");
            return;
        }

        const { error } = await supabase
            .from('test_steps')
            .insert({
                test_case_id: testCase!.id,
                description: newStepData.description,
                expected_result: newStepData.expectedResult,
            });
        
        if (error) {
            console.error("Failed to add new step:", error);
            alert("Error adding step. See console for details.");
        } else {
            await fetchTestData(); 
            setNewStepData({ description: '', expectedResult: '' });
            setIsAddStepDialogOpen(false);
        }
    };

    const handleDeleteStep = async (stepId: number) => {
        if (!window.confirm("Are you sure you want to delete this step? This action cannot be undone.")) {
            return;
        }

        const { error } = await supabase
            .from('test_steps')
            .delete()
            .eq('id', stepId);

        if (error) {
            console.error("Failed to delete step:", error);
            toast.error("Error deleting step.");
        } else {
            toast.success("Step deleted successfully.");
            await fetchTestData(); // Refresh data to show the change
        }
    };

    const handleAddComment = async (stepId: number) => {
        if (!newComment.trim() || !user || !profile) return;
        const commentToAdd: StepComment = {
            id: uuidv4(),
            timestamp: new Date().toISOString(),
            content: newComment,
            author_id: user.id,
            author_name: profile.full_name || user.email!,
        };
        const stepToUpdate = steps.find(s => s.id === stepId)!;
        const updatedComments = [...(stepToUpdate.comments || []), commentToAdd];
        const { error } = await supabase.from('test_steps').update({ comments: updatedComments, updated_by: user!.id }).eq('id', stepId);
        if (error) {
            toast.error("Failed to add comment.");
        } else {
            await addHistoryEntry(stepId, `Comment added.`);
            toast.success("Comment added successfully.");
            await fetchTestData();
            setNewComment('');
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, stepId: number) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${stepId}_${uuidv4()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('test-screenshots').upload(fileName, file);
        if (uploadError) { console.error("Error uploading image:", uploadError); return; }
        const { data: { publicUrl } } = supabase.storage.from('test-screenshots').getPublicUrl(fileName);
        const newImage = { id: uuidv4(), url: publicUrl, caption: file.name };
        const stepToUpdate = steps.find(s => s.id === stepId)!;
        const updatedGallery = [...(stepToUpdate.imageGallery || []), newImage];
        const { error: dbError } = await supabase.from('test_steps').update({ image_gallery: updatedGallery, updated_by: user!.id }).eq('id', stepId);
        if (dbError) {
            toast.error("Failed to save image reference.");
        } else {
            await addHistoryEntry(stepId, `Image "${file.name}" uploaded.`);
            toast.success("Image uploaded successfully.");
            await fetchTestData();
        }
    };

    const handleImageDelete = async (stepId: number, imageId: string, imageUrl: string) => {
        if (!window.confirm("Are you sure you want to delete this image?")) return;
        const filePath = imageUrl.substring(imageUrl.lastIndexOf('/test-screenshots/') + 1);
        const { error: storageError } = await supabase.storage
            .from('test-screenshots')
            .remove([filePath]);

        if (storageError) {
            console.error("Error deleting image from storage:", storageError);
            alert("Failed to delete image file.");
            return;
        }

        const stepToUpdate = steps.find(s => s.id === stepId)!;
        const updatedGallery = stepToUpdate.imageGallery?.filter(img => img.id !== imageId) || [];

        const { error: dbError } = await supabase
            .from('test_steps')
            .update({ image_gallery: updatedGallery })
            .eq('id', stepId);

        if (dbError) {
            console.error("Error updating image gallery in DB:", dbError);
            alert("Failed to update database.");
        } else {
            const imageName = imageUrl.split('/').pop() || 'unknown_image';
            await addHistoryEntry(stepId, `Image "${imageName}" deleted.`);
            toast.success("Image deleted successfully.");
            await fetchTestData();
        }
    };

    const handleDuplicateTest = async () => {
        if (!testCase || !user) return;

        const newTitle = `[COPY] ${testCase.title}`;

        try {
            // Vytvorenie nového test case-u
            const { data: newTestCaseData, error: newTestCaseError } = await supabase
                .from('test_cases')
                .insert({
                    title: newTitle,
                    description: testCase.description,
                    responsible: testCase.responsible,
                    created_by: user.id,
                    status: 'Not Started',
                    // Ostatné polia podľa potreby
                })
                .select()
                .single();

            if (newTestCaseError) throw newTestCaseError;

            // Klonovanie krokov
            const newSteps = steps.map(step => ({
                test_case_id: newTestCaseData.id,
                description: step.description,
                expected_result: step.expectedResult,
                status: 'Not Started' as TestStepStatus, // Reset statusu
                assignee_id: null, // Reset assignee
                // Klonujeme len relevantné polia, vynechávame históriu, komentáre, obrázky
            }));

            if (newSteps.length > 0) {
                const { error: newStepsError } = await supabase.from('test_steps').insert(newSteps);
                if (newStepsError) throw newStepsError;
            }

            toast.success("Test case duplicated successfully!");
            router.push(`/tests/${newTestCaseData.id}`); // Presmerovanie na nový test

        } catch (error) {
            console.error("Failed to duplicate test case:", error);
            toast.error("Error duplicating test case.");
        }
    };

    const handleToggleFlag = async () => {
        if (!testCase || !user) return;

        const isCurrentlyImportant = testCase.category === 'important';
        const newCategory = isCurrentlyImportant ? null : 'important';

        const { error } = await supabase
            .from('test_cases')
            .update({ category: newCategory, updated_by: user.id })
            .eq('id', testCase.id);

        if (error) {
            toast.error("Failed to update flag status.");
            console.error(error);
        } else {
            toast.success(`Test case marked as ${newCategory ? 'important' : 'normal'}.`);
            await fetchTestData();
        }
    };

    const handleRetestToggle = async (isChecked: boolean) => {
        if (!testCase || !user) return;

        const { error } = await supabase
            .from('test_cases')
            .update({ retest_required: isChecked, updated_by: user.id })
            .eq('id', testCase.id);

        if (error) {
            toast.error("Failed to update retest flag.");
            console.error(error);
        } else {
            toast.success(`Retest requirement updated.`);
            await fetchTestData();
        }
    };


    if (loading) return <div className="container p-8">Loading test details...</div>;
    if (!testCase) return <div className="container p-8">Test case not found.</div>;

    return (
        <main className="container mx-auto p-4 md:p-8">
            <div className="mb-6 flex justify-between items-center print:hidden">
                <Link href="/"><Button variant="outline">← Back to Dashboard</Button></Link>
                <div className="flex gap-2">
                    <Button onClick={handleDuplicateTest} variant="outline"><Copy className="mr-2 h-4 w-4" />Duplicate Test</Button>
                    <Button onClick={() => window.print()} variant="outline"><Printer className="mr-2 h-4 w-4" />Export / Print</Button>
                </div>
            </div>
            
            <Card className="mb-8">
                <CardHeader>
                    {editingHeaderField === 'title' ? (
                        <div className="flex items-center gap-2">
                            <Input value={headerEditText} onChange={(e) => setHeaderEditText(e.target.value)} autoFocus onKeyDown={(e) => e.key === 'Enter' && handleSaveHeaderField('title')} />
                            <Button size="icon" onClick={() => handleSaveHeaderField('title')}><Check className="h-4 w-4" /></Button>
                            <Button size="icon" variant="ghost" onClick={() => setEditingHeaderField(null)}><X className="h-4 w-4" /></Button>
                        </div>
                    ) : (
                        <div className="group flex items-center justify-between">
                             <div className="flex items-center gap-2">
                                <CardTitle className="text-2xl">{testCase.title}</CardTitle>
                                <Star
                                    onClick={handleToggleFlag}
                                    className={`h-5 w-5 cursor-pointer transition-colors ${testCase.category === 'important' ? 'text-yellow-500 fill-yellow-500' : 'text-gray-400 hover:text-gray-600'}`}
                                />
                            </div>
                            {(profile?.role === 'admin' || user?.id === testCase.created_by) && (
                                <Button size="icon" variant="ghost" className="opacity-0 group-hover:opacity-100" onClick={() => { setEditingHeaderField('title'); setHeaderEditText(testCase.title); }}>
                                    <Pencil className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    )}
                    <div className="flex items-center space-x-4 pt-2">
                        <CardDescription>
                            {editingHeaderField === 'responsible' ? (
                                <div className="flex items-center gap-2">
                                    <UserCombobox 
                                        profiles={allProfiles}
                                        value={headerEditText}
                                        onValueChange={setHeaderEditText}
                                    />
                                    <Button size="icon" onClick={() => handleSaveHeaderField('responsible')}><Check className="h-4 w-4" /></Button>
                                    <Button size="icon" variant="ghost" onClick={() => setEditingHeaderField(null)}><X className="h-4 w-4" /></Button>
                                </div>
                            ) : (
                                <div className="group flex items-center">
                                    <span>Responsible: {testCase.responsible}</span>
                                    {(profile?.role === 'admin' || user?.id === testCase.created_by) && (
                                        <Button size="icon" variant="ghost" className="opacity-0 group-hover:opacity-100 h-6 w-6 ml-1" onClick={() => { setEditingHeaderField('responsible'); setHeaderEditText(testCase.responsible); }}>
                                            <Pencil className="h-3 w-3" />
                                        </Button>
                                    )}
                                </div>
                            )}
                        </CardDescription>

                        {/* Failed Responsible */}
                        {testCase.status.includes('Failed') && (
                            <div className="flex items-center gap-2">
                                <Label htmlFor="failed-responsible">Failed Responsible:</Label>
                                <UserCombobox
                                    profiles={allProfiles}
                                    value={testCase.failed_responsible || ''}
                                    onValueChange={(newValue) => handleSpecialResponsibleChange('failed_responsible', newValue)}
                                />
                            </div>
                        )}

                        {/* In Progress Responsible */}
                        {testCase.status === 'In Progress' && (
                            <div className="flex items-center gap-2">
                                <Label htmlFor="inprogress-responsible">In Progress Responsible:</Label>
                                <UserCombobox
                                    profiles={allProfiles}
                                    value={testCase.inprogress_responsible || ''}
                                    onValueChange={(newValue) => handleSpecialResponsibleChange('inprogress_responsible', newValue)}
                                />
                            </div>
                        )}

                        <Badge variant={testCase.status.includes('Failed') ? 'destructive' : 'default'}>{testCase.status}</Badge>
                        {testCase.retest_required && <Badge variant="secondary">Retest Required</Badge>}
                    </div>
                    <div className="flex items-center space-x-2 pt-2">
                        <Switch
                            id="retest-required"
                            checked={!!testCase.retest_required}
                            onCheckedChange={handleRetestToggle}
                        />
                        <Label htmlFor="retest-required">Retest Required</Label>
                    </div>
                </CardHeader>
                <CardContent>
                    {editingHeaderField === 'description' ? (
                        <div className="space-y-2">
                            <Label>Editing Description (Markdown supported)</Label>
                            <Editor 
                                initialState={testCase.description_json || testCase.description}
                                onChange={(editorState) => {
                                    // Súbežne aktualizujeme OBA stavy
                                    const stateJSON = JSON.stringify(editorState.toJSON());
                                    setEditorStateJSON(stateJSON);
                                    editorState.read(() => {
                                        setHeaderEditText($getRoot().getTextContent());
                                    });
                                }}
                            />
                            <div className="flex items-center justify-between">
                                <div className="flex gap-2">
                                {/* OPRAVA: Voláme s 'description', nie 'description_json' */}
                                <Button size="sm" onClick={() => handleSaveHeaderField('description')}>Save Description</Button>
                                <Button size="sm" variant="ghost" onClick={() => setEditingHeaderField(null)}>Cancel</Button>
                                </div>
                                <a href="https://www.markdownguide.org/basic-syntax/" target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground hover:underline">
                                    Markdown Help
                                </a>
                            </div>
                        </div>
                    ) : (
                        <div className="group flex items-start justify-between">
                            {/* Použijeme náš nový Viewer */}
                            <div className="text-sm prose dark:prose-invert max-w-none break-words">
                                <Viewer content={testCase.description_json || testCase.description} />
                            </div>
                            {(profile?.role === 'admin' || user?.id === testCase.created_by) && (
                                <Button size="icon" variant="ghost" className="opacity-0 group-hover:opacity-100" onClick={() => { setEditingHeaderField('description'); }}>
                                    <Pencil className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            <h2 className="text-2xl font-bold tracking-tight mb-4">Test Steps</h2>
            <div className="rounded-md border">
                <Table className="table-fixed w-full">
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[50px]"></TableHead>
                            <TableHead className="w-[50px]">#</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Expected Result</TableHead>
                            <TableHead className="w-[120px] text-center">Actual Result</TableHead>
                            <TableHead className="w-[180px] text-center">Status</TableHead>
                            <TableHead className="w-[50px] text-center">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {steps.map((step, index) => (
                            <Fragment key={step.id}>
                                <TableRow>
                                    <TableCell className="align-middle"><Button variant="ghost" size="icon" onClick={() => setExpandedStepId(prevId => prevId === step.id ? null : step.id)}><ChevronDown className={`h-4 w-4 transition-transform ${expandedStepId === step.id ? 'rotate-180' : ''}`} /></Button></TableCell>
                                    <TableCell className="align-middle">{index + 1}</TableCell>
                                    
                                    {/* ZJEDNODUŠENÉ BUNKY - IBA ZOBRAZUJÚ SKRÁTENÝ TEXT */}
                                    <TableCell className="align-middle truncate">{step.description}</TableCell>
                                    <TableCell className="align-middle truncate">{step.expectedResult}</TableCell>
                                    <TableCell className="text-center align-middle" onClick={(e) => e.stopPropagation()}>{step.imageGallery && step.imageGallery.length > 0 ? (<div className="flex items-center justify-center space-x-2"><ImageIcon className="h-4 w-4 text-muted-foreground" /><span>{step.imageGallery.length}</span></div>) : (<span className="text-muted-foreground">--</span>)}</TableCell>
                                    <TableCell className="text-center align-middle" onClick={(e) => e.stopPropagation()}>
                                        <Select value={step.status} onValueChange={(newStatus: TestStepStatus) => handleStatusChange(step.id, newStatus)} disabled={!(profile?.role === 'admin' || user?.id === testCase.created_by)}>
                                            <SelectTrigger className="w-[150px] mx-auto"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Not Started">Not Started</SelectItem>
                                                <SelectItem value="In Progress">In Progress</SelectItem>
                                                <SelectItem value="Passed">Passed</SelectItem>
                                                <SelectItem value="Failed">Failed</SelectItem>
                                                 <SelectItem value="Failed - Blocked">Failed - Blocked</SelectItem>
                                                 <SelectItem value="Failed - Awaiting Retest">Failed - Awaiting Retest</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell className="text-center align-middle" onClick={(e) => e.stopPropagation()}>
                                        {(profile?.role === 'admin' || user?.id === testCase.created_by) && (
                                             <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            This action cannot be undone. This will permanently delete test step #{index + 1}.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDeleteStep(step.id)}>Delete</AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        )}
                                    </TableCell>
                                </TableRow>

                                {/* ROZBALENÝ RIADOK S DETAILMI */}
                                {expandedStepId === step.id && (
                                    <TableRow className="bg-muted/20">
                                        <TableCell colSpan={7} className="p-4">
                                            {editingStep?.id === step.id ? (
                                                // EDITAČNÝ MÓD
                                                <div className="space-y-2">
                                                    <Label className="font-semibold">Editing: {editingStep.field}</Label>
                                                    <Editor 
                                                        initialState={editingStep.field === 'description' ? step.description_json || step.description : step.expected_result_json || step.expectedResult}
                                                        onChange={(editorState: EditorState) => {
                                                            const stateJSON = JSON.stringify(editorState.toJSON());
                                                            setEditorStateJSON(stateJSON);
                                                            editorState.read(() => { setEditText($getRoot().getTextContent()); });
                                                        }} 
                                                    />
                                                    <div className="flex gap-2">
                                                        <Button size="sm" onClick={() => handleSaveStepField(step.id, editingStep.field!)}>Save Changes</Button>
                                                        <Button size="sm" variant="ghost" onClick={() => setEditingStep(null)}>Cancel</Button>
                                                    </div>
                                                </div>
                                            ) : (
                                                // ZOBRAZOVACÍ MÓD
                                                <div className="space-y-6">
                                                    <div className="grid grid-cols-2 gap-x-8">
                                                        <div className="group relative space-y-1">
                                                            <Label className="font-semibold">Full Description</Label>
                                                            <div className="text-sm prose dark:prose-invert max-w-none break-words"><Viewer content={step.description_json || step.description} /></div>
                                                            {(profile?.role === 'admin' || user?.id === testCase.created_by) && (<Button size="icon" variant="ghost" className="absolute -top-1 right-0 opacity-0 group-hover:opacity-100 h-6 w-6" onClick={() => { setEditingStep({ id: step.id, field: 'description' }); }}><Pencil className="h-3 w-3" /></Button>)}
                                                        </div>
                                                        {/* Comments & Observations */}
                                                        <div>
                                                            <Label>Comments & Observations</Label>
                                                            <div className="mt-2 border rounded-md p-2 h-40 overflow-y-auto space-y-3 bg-background">
                                                                {step.comments && step.comments.length > 0 ? (step.comments.map(comment => (<div key={comment.id} className="text-sm"><p className="font-semibold">{comment.author_name} <span className="font-normal text-xs text-muted-foreground">({new Date(comment.timestamp).toLocaleString('sk-SK')})</span></p><p className="whitespace-pre-wrap pl-2 border-l-2">{comment.content}</p></div>))) : <p className="text-muted-foreground p-4 text-center">No comments yet.</p>}
                                                            </div>
                                                            <div className="relative mt-2">
                                                                <Textarea placeholder="Add a new comment..." value={newComment} onChange={e => setNewComment(e.target.value)} rows={2} className="pr-12"/>
                                                                <Button onClick={() => handleAddComment(step.id)} size="icon" className="absolute bottom-2 right-2 h-7 w-7"><Send className="h-4 w-4" /></Button>
                                                            </div>
                                                        </div>
                                                        {/* Attached Images */}
                                                        <div>
                                                            <Label>Attached Images</Label>
                                                            <div className="mt-2 border rounded-md p-2 h-32 overflow-y-auto flex flex-wrap gap-2 bg-background">
                                                                {step.imageGallery && step.imageGallery.length > 0 ? step.imageGallery.map(img => (<div key={img.id} className="relative group"><Dialog><DialogTrigger asChild><div className="relative h-24 w-24 rounded-md overflow-hidden cursor-pointer"><Image src={img.url} alt={img.caption || ''} fill style={{ objectFit: 'cover' }} /><div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><ZoomIn className="text-white h-6 w-6" /></div></div></DialogTrigger><DialogContent className="w-[90vw] max-w-[90vw] h-[90vh] flex flex-col p-4"><DialogHeader className="flex-shrink-0"><DialogTitle>{img.caption || `Image from Step ${step.id}`}</DialogTitle></DialogHeader><div className="relative flex-grow w-full h-full border rounded-md bg-muted/20"><TransformWrapper><TransformComponent wrapperClass="!w-full !h-full" contentClass="!w-full !h-full flex items-center justify-center"><div className="relative w-full h-full"><Image src={img.url} alt={img.caption || ''} fill style={{ objectFit: 'contain' }} /></div></TransformComponent></TransformWrapper></div></DialogContent></Dialog>{(profile?.role === 'admin' || user?.id === testCase.created_by) && (<Button variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleImageDelete(step.id, img.id, img.url)}><X className="h-4 w-4" /></Button>)}</div>)) : <p className="text-muted-foreground text-center w-full self-center">No images attached.</p>}
                                                            </div>
                                                            {(profile?.role === 'admin' || user?.id === testCase.created_by) && (<><input type="file" ref={fileInputRef} onChange={e => handleImageUpload(e, step.id)} className="hidden" accept="image/png, image/jpeg, image/gif" /><Button onClick={() => fileInputRef.current?.click()} size="sm" variant="outline" className="mt-2"><Upload className="mr-2 h-4 w-4" /> Upload Image</Button></>)}
                                                        </div>
                                                    </div>
                                                    {/* ===== PRAVÝ STĹPEC ===== */}
                                                    <div className="space-y-6">
                                                        <div className="group relative space-y-1">
                                                            <Label className="font-semibold">Full Expected Result</Label>
                                                            <div className="text-sm prose dark:prose-invert max-w-none break-words"><Viewer content={step.expected_result_json || step.expectedResult} /></div>
                                                            {(profile?.role === 'admin' || user?.id === testCase.created_by) && (<Button size="icon" variant="ghost" className="absolute -top-1 right-0 opacity-0 group-hover:opacity-100 h-6 w-6" onClick={() => { setEditingStep({ id: step.id, field: 'expectedResult' }); }}><Pencil className="h-3 w-3" /></Button>)}
                                                        </div>
                                                        {/* Assigned To */}
                                                        <div>
                                                            <Label>Assigned To</Label>
                                                            <Select value={step.assignee_id || 'unassigned'} onValueChange={(value) => handleAssigneeChange(step.id, value === 'unassigned' ? null : value)} disabled={!(profile?.role === 'admin' || user?.id === testCase.created_by)}>
                                                                <SelectTrigger className="mt-2"><SelectValue placeholder="Assign a user..." /></SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="unassigned">-- Unassigned --</SelectItem>
                                                                    {allProfiles.map(p => (<SelectItem key={p.id} value={p.id}>{p.full_name}</SelectItem>))}
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                        {/* History of Changes */}
                                                        <div>
                                                            <Label>History of Changes</Label>
                                                            <div className="text-sm border rounded-md p-2 h-full overflow-y-auto bg-background">
                                                                {step.history && step.history.length > 0 ? (<ul>{step.history.map(entry => (<li key={entry.timestamp} className="mb-1 text-xs"><strong className="font-semibold">{new Date(entry.timestamp).toLocaleString('sk-SK')}:</strong> {entry.change}</li>))}</ul>) : <p className="text-muted-foreground p-4 text-center">No changes recorded yet.</p>}
                                                            </div>
                                                        </div>
                                                        {/* Last Updated */}
                                                        <div className="text-xs text-muted-foreground pt-4">
                                                            {step.updated_at && (
                                                                <div className="flex items-center space-x-1">
                                                                    <Clock className="h-3 w-3" />
                                                                    <span>
                                                                        Last updated {formatDistanceToNow(new Date(step.updated_at), { addSuffix: true })} 
                                                                        by {findProfileNameById(step.updated_by)}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                )}
                        </Fragment>
                    ))}
                </TableBody>
            </Table>
            </div>
            
            <div className="mt-6 flex justify-end">
                <Dialog open={isAddStepDialogOpen} onOpenChange={setIsAddStepDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add New Step
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Add a New Test Step</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="description" className="text-right">Description</Label>
                                <Input id="description" value={newStepData.description} onChange={(e) => setNewStepData({...newStepData, description: e.target.value})} className="col-span-3" />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="expectedResult" className="text-right">Expected Result</Label>
                                <Input id="expectedResult" value={newStepData.expectedResult} onChange={(e) => setNewStepData({...newStepData, expectedResult: e.target.value})} className="col-span-3" />
                            </div>
                        </div>
                        <Button onClick={handleAddNewStep}>Create Step</Button>
                    </DialogContent>
                </Dialog>
            </div>
        </main>
    );
}

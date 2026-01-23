'use client';

import { useState, useEffect } from "react";
// import { supabase } from "@/lib/supabaseClient"; // REMOVED
import { getEpics, createEpic } from "@/actions/epic-actions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PlusCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Epic } from "@/types";

export default function EpicsPage() {
    const [epics, setEpics] = useState<Epic[]>([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [newEpic, setNewEpic] = useState({ title: '', description: '' });

    const fetchEpics = async () => {
        setLoading(true);
        const data = await getEpics();
        if (data) {
            setEpics(data as Epic[]);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchEpics();
    }, []);

    const handleCreateEpic = async () => {
        if (!newEpic.title) return;
        await createEpic(newEpic.title, newEpic.description);
        toast.success("Epic created!");
        setNewEpic({ title: '', description: '' });
        setIsDialogOpen(false);
        fetchEpics();
    };

    return (
        <main className="container mx-auto p-4 md:p-8 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Epics</h1>
                    <p className="text-muted-foreground">Manage test suites and large feature groups.</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild><Button><PlusCircle className="mr-2 h-4 w-4" /> Create Epic</Button></DialogTrigger>
                    <DialogContent>
                        <DialogHeader><DialogTitle>Create New Epic</DialogTitle></DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="title">Title</Label>
                                <Input id="title" value={newEpic.title} onChange={e => setNewEpic({...newEpic, title: e.target.value})} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="desc">Description</Label>
                                <Textarea id="desc" value={newEpic.description} onChange={e => setNewEpic({...newEpic, description: e.target.value})} />
                            </div>
                        </div>
                        <Button onClick={handleCreateEpic}>Create</Button>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={3} className="text-center h-24"><Loader2 className="h-6 w-6 animate-spin mx-auto" /></TableCell></TableRow>
                            ) : epics.length > 0 ? (
                                epics.map(epic => (
                                    <TableRow key={epic.id}>
                                        <TableCell className="font-medium">{epic.title}</TableCell>
                                        <TableCell>{epic.description}</TableCell>
                                        <TableCell><Badge variant="outline">{epic.status}</Badge></TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow><TableCell colSpan={3} className="text-center h-24 text-muted-foreground">No epics found.</TableCell></TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </main>
    );
}

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createTestCase } from '@/actions/test-actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function NewTestPage() {
    const router = useRouter();
    const [pending, setPending] = useState(false);

    const handleSubmit = async (formData: FormData) => {
        setPending(true);
        const res = await createTestCase(formData);
        if (res?.error) {
            toast.error(res.error);
            setPending(false);
        }
        // Redirect handled by action
    };

    return (
        <main className="container mx-auto p-8 max-w-2xl">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">Create New Test Case</CardTitle>
                </CardHeader>
                <CardContent>
                    <form action={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Input id="title" name="title" placeholder="e.g., ITC_999_Payment_Process" required />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="category">Category</Label>
                            <Select name="category" defaultValue="General">
                                <SelectTrigger>
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="General">General</SelectItem>
                                    <SelectItem value="Logistics">Logistics</SelectItem>
                                    <SelectItem value="Finance">Finance</SelectItem>
                                    <SelectItem value="Smoke Test">Smoke Test</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="responsible">Responsible Person</Label>
                            <Input id="responsible" name="responsible" placeholder="John Doe" required />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea id="description" name="description" placeholder="Brief description of the test scenario..." rows={4} />
                        </div>

                        <div className="flex justify-end space-x-4">
                            <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
                            <Button type="submit" disabled={pending}>{pending ? 'Creating...' : 'Create Test Case'}</Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </main>
    );
}

'use client';

import { useState, useEffect } from "react";
import { getTestCases, updateTestCaseStatus } from "@/actions/test-actions";
import { TestCase, TestCaseStatus } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  defaultDropAnimationSideEffects,
  DragEndEvent,
  DragStartEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const COLUMNS: { id: TestCaseStatus; label: string }[] = [
    { id: 'Not Started', label: 'Not Started' },
    { id: 'In Progress', label: 'In Progress' },
    { id: 'Passed', label: 'Passed' },
    { id: 'Failed', label: 'Failed' },
];

function SortableItem({ test }: { test: TestCase }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: test.id, data: { ...test } });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
            <Card className="cursor-grab hover:shadow-md transition-shadow mb-2">
                <CardContent className="p-3">
                        <p className="font-medium text-sm mb-2 line-clamp-2">{test.title}</p>
                        <div className="flex justify-between items-center text-xs text-muted-foreground">
                            <span>{test.responsible}</span>
                            {test.category && <Badge variant="outline" className="text-[10px] h-5">{test.category}</Badge>}
                        </div>
                </CardContent>
            </Card>
        </div>
    );
}

// Separate component for Droppable Column to manage useSortable if we wanted sortable inside columns too,
// but for simple status change, Droppable is enough. However, dnd-kit works best with SortableContext for items.
function KanbanColumn({ id, title, tests }: { id: string, title: string, tests: TestCase[] }) {
    const { setNodeRef } = useSortable({ id });

    return (
        <div ref={setNodeRef} className="flex flex-col bg-muted/30 rounded-lg border p-2 h-full min-w-[280px]">
            <div className="flex items-center justify-between p-2 mb-2 font-semibold">
                <span>{title}</span>
                <Badge variant="secondary">{tests.length}</Badge>
            </div>
            <div className="flex-1 overflow-y-auto p-1">
                <SortableContext items={tests.map(t => t.id)} strategy={verticalListSortingStrategy}>
                    {tests.map(test => (
                        <SortableItem key={test.id} test={test} />
                    ))}
                </SortableContext>
            </div>
        </div>
    );
}

export default function KanbanPage() {
    const [tests, setTests] = useState<TestCase[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeId, setActiveId] = useState<string | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    useEffect(() => {
        const fetchTests = async () => {
            setLoading(true);
            const { testCases } = await getTestCases(1, 1000); // Fetch all for board
            // transform dates
            const formatted = testCases.map((t: any) => ({
                ...t,
                status: t.status as TestCaseStatus,
                dateCompleted: t.date_completed?.toISOString(),
                updated_at: t.updated_at.toISOString(),
            }));
            setTests(formatted as any);
            setLoading(false);
        };
        fetchTests();
    }, []);

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);

        if (!over) return;

        const activeTestId = active.id as string;
        const overId = over.id as string;

        // Find the column (status) we dropped into
        // 'overId' could be a column ID OR another item ID within that column
        let newStatus: TestCaseStatus | null = null;

        // Check if overId is a column
        const isColumn = COLUMNS.some(col => col.id === overId);
        if (isColumn) {
            newStatus = overId as TestCaseStatus;
        } else {
            // It's an item, find its status
            const overTest = tests.find(t => t.id === overId);
            if (overTest) {
                newStatus = overTest.status;
            }
        }

        if (newStatus) {
            // Optimistic update
            setTests(current => {
                return current.map(t => {
                    if (t.id === activeTestId) {
                        return { ...t, status: newStatus! };
                    }
                    return t;
                });
            });

            // Persist
            await updateTestCaseStatus(activeTestId, newStatus);
        }
    };

    const activeTest = tests.find(t => t.id === activeId);

    return (
        <main className="container mx-auto p-4 md:p-8 h-[calc(100vh-4rem)] flex flex-col">
             <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight">Demand Manager (Kanban)</h1>
                <p className="text-muted-foreground">Drag and drop to update status.</p>
            </div>

            {loading ? (
                <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
            ) : (
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCorners}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                >
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 overflow-x-auto pb-4">
                        {COLUMNS.map(col => (
                            <KanbanColumn
                                key={col.id}
                                id={col.id}
                                title={col.label}
                                tests={tests.filter(t => t.status === col.id)}
                            />
                        ))}
                    </div>
                    <DragOverlay>
                        {activeTest ? (
                             <Card className="cursor-grabbing shadow-lg w-[280px]">
                                <CardContent className="p-3">
                                    <p className="font-medium text-sm mb-2">{activeTest.title}</p>
                                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                                        <span>{activeTest.responsible}</span>
                                        {activeTest.category && <Badge variant="outline">{activeTest.category}</Badge>}
                                    </div>
                                </CardContent>
                            </Card>
                        ) : null}
                    </DragOverlay>
                </DndContext>
            )}
        </main>
    );
}

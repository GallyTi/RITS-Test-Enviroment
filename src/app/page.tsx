import { getTestCases, getTestCaseStats } from '@/actions/test-actions';
import DashboardClient from '@/components/DashboardClient';
import { TestCaseStatus } from '@/types';

export default async function HomePage() {
  // Fetch initial data on the server
  const [{ testCases, totalCount }, stats] = await Promise.all([
    getTestCases(1, 10),
    getTestCaseStats()
  ]);

  // Transform data for the client component
  const initialTests = testCases.map((t) => ({
    ...t,
    status: t.status as TestCaseStatus,
    dateCompleted: t.date_completed?.toISOString(),
    failureReason: t.failure_reason,
    updated_at: t.updated_at.toISOString(),
    updated_by: t.updated_by,
    created_by: t.created_by,
    description_json: t.description_json as any,
  }));

  return (
    <DashboardClient
      initialTests={initialTests as any}
      initialTotal={totalCount}
      initialStats={stats}
    />
  );
}

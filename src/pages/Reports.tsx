
import { useEffect } from 'react';
import { useReportStore } from '@/store/reportStore';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { ReportForm } from '@/components/reports/ReportForm';
import { ReportTable } from '@/components/reports/ReportTable';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { Skeleton } from '@/components/ui/skeleton';

const ReportsLoadingSkeleton = () => (
  <div className="space-y-6">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <Skeleton className="h-8 w-64 mb-2" />
        <Skeleton className="h-4 w-96" />
      </div>
      <Skeleton className="h-9 w-28" />
    </div>

    {/* Report Form Skeleton */}
    <div className="border rounded-lg p-6 bg-white dark:bg-gray-800 shadow-sm">
      <Skeleton className="h-6 w-48 mb-4" />
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <div className="flex justify-end">
          <Skeleton className="h-9 w-28" />
        </div>
      </div>
    </div>

    {/* Report Table Skeleton */}
    <div className="border rounded-lg overflow-hidden bg-white dark:bg-gray-800 shadow-sm">
      <div className="p-4 border-b">
        <div className="flex justify-between items-center">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-8 w-32" />
        </div>
      </div>
      <div className="p-4">
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="border rounded p-4">
              <div className="flex justify-between mb-2">
                <Skeleton className="h-4 w-96" />
                <Skeleton className="h-5 w-24" />
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const Reports = () => {
  const { isLoading: isAuthLoading } = useProtectedRoute();
  const { getReports, isLoading, dataLoaded } = useReportStore();
  
  useEffect(() => {
    if (!isAuthLoading) {
      getReports(true); // force fetch on mount
    }
  }, [getReports, isAuthLoading]);

  const handleRefresh = () => {
    getReports(true); // force fetch on refresh
  };

  if (isAuthLoading || (isLoading && !dataLoaded)) {
    return (
      <DashboardLayout>
        <ReportsLoadingSkeleton />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Reports Management</h1>
            <p className="text-gray-500 dark:text-gray-400">
              Submit and monitor content piracy reports.
            </p>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <ReportForm />
        <ReportTable />
      </div>
    </DashboardLayout>
  );
};

export default Reports;

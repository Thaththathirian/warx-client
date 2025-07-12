
import { useState, useEffect } from 'react';
import { useUsersStore } from '@/store/userStore';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { UserTable } from '@/components/users/UserTable';
import { UserDialog } from '@/components/users/UserDialog';
import { Button } from '@/components/ui/button';
import { PlusCircle, RefreshCw } from 'lucide-react';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { Skeleton } from '@/components/ui/skeleton';

const UsersLoadingSkeleton = () => (
  <div className="space-y-6">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <Skeleton className="h-8 w-64 mb-2" />
        <Skeleton className="h-4 w-96" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-9 w-28" />
      </div>
    </div>
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-end">
        <Skeleton className="h-10 w-96" />
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="border rounded-md overflow-hidden">
        <div className="bg-white dark:bg-gray-800 p-4">
          <div className="grid grid-cols-4 gap-4 border-b pb-4">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-full" />
          </div>
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="grid grid-cols-4 gap-4 py-4 border-b">
              <div className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div>
                  <Skeleton className="h-5 w-32 mb-1" />
                  <Skeleton className="h-3 w-40" />
                </div>
              </div>
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-6 w-20" />
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-between items-center">
        <Skeleton className="h-5 w-64" />
        <Skeleton className="h-8 w-64" />
      </div>
    </div>
  </div>
);

const Users = () => {
  const { isLoading: isAuthLoading } = useProtectedRoute();
  const { getEmployees, isLoading, dataLoaded } = useUsersStore();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  
  useEffect(() => {
    if (!isAuthLoading) {
      getEmployees();
    }
  }, [getEmployees, isAuthLoading]);

  const handleRefresh = () => {
    getEmployees(1, 10, '', true); // force refresh
  };

  if (isAuthLoading || (isLoading && !dataLoaded)) {
    return (
      <DashboardLayout>
        <UsersLoadingSkeleton />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Users Management</h1>
            <p className="text-gray-500 dark:text-gray-400">
              Add, edit, and manage user accounts for your organization.
            </p>
          </div>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button onClick={() => setIsAddDialogOpen(true)} size="sm">
              <PlusCircle className="h-4 w-4 mr-2" />
              Add User
            </Button>
          </div>
        </div>

        <UserTable />
        
        <UserDialog 
          open={isAddDialogOpen} 
          onOpenChange={setIsAddDialogOpen} 
          mode="add" 
        />
      </div>
    </DashboardLayout>
  );
};

export default Users;

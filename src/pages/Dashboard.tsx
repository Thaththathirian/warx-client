
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import PlatformDistributionSummary from '@/components/dashboard/PlatformDistributionSummary';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const Dashboard = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { page } = useParams<{ page?: string }>();
  const [content, setContent] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      setContent(`Welcome, ${user.name}! You are on page: ${page || 'main'}`);
    }
  }, [user, navigate, page]);

  if (!user) {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
        
        <div className="grid grid-cols-1 gap-6">
          {content && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">Welcome</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{content}</p>
              </CardContent>
            </Card>
          )}
          
          {/* Platform Distribution Summary */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">Platform Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <PlatformDistributionSummary />
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;

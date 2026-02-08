// src/components/agent/AgentDashboard.tsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import axios from 'axios';
import {
  Plus,
  Users,
  Home,
  TrendingUp,
  DollarSign,
  Calendar,
  RefreshCw,
  MessageCircle,
  Star,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import PropertyCard from '@/components/PropertyCard';
import { useAuth } from '@/context/AuthContext';
import { AddClientModal } from './Clients/AddClientModal';
import { AddTaskModal } from './Tasks/AddTaskModal';
import { NotificationBell } from './NotificationBell';

const AgentDashboard: React.FC = () => {
  const { user } = useAuth();

  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [isAddClientOpen, setIsAddClientOpen] = useState(false);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);

  // Compact PKR formatter – short + readable + box-friendly
// Short, clean, no decimals, PKR style – box friendly
// const formatPKR = (amount: number): string => {
//   if (!amount || amount <= 0) return '₹0';

//   const abs = Math.abs(amount);

//   if (abs >= 10_000_000) {
//     // Crore (10 million+)
//     const cr = Math.round(abs / 10_000_000);
//     return `₹${cr} Cr`;
//   }

//   if (abs >= 100_000) {
//     // Lakh (1 lakh+)
//     const lakh = Math.round(abs / 100_000);
//     return `₹${lakh} L`;
//   }

//   if (abs >= 1_000) {
//     // Thousand (1 thousand+)
//     const thousand = Math.round(abs / 1_000);
//     return `₹${thousand} K`;
//   }

//   // Chhota amount – full with commas
//   return `₹${abs.toLocaleString('en-PK')}`;
// };
  // FETCH AGENT DASHBOARD DATA FROM BACKEND
  const fetchAgentData = async () => {
    if (!user || user.role !== 'agent') {
      setLoading(false);
      return;
    }

    try {
      setRefreshing(true);
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/agent/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        setDashboardData(res.data.data);
      }
    } catch (err: any) {
      console.error('Failed to load agent dashboard:', err);
      toast({
        title: 'Error',
        description: 'Failed to load dashboard data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

 // Yeh purana useEffect hata do
// useEffect(() => {
//   fetchAgentData();
// }, [user]);

// ISKI JAGAH YEH DAAL DO
useEffect(() => {
  if (!user || user.role !== 'agent') {
    setLoading(false);
    return;
  }
  fetchAgentData();
}, [user?._id]); // ← Critical: user update hone pe dobara fetch karega

  // REFRESH BUTTON HANDLER
  const handleRefresh = () => {
    fetchAgentData();
  };

  // TASK CREATE HONE KE BAAD TURANT DIKHAO + REFRESH
  const handleTaskCreated = (newTask: any) => {
    // Manual add for instant show
    const formattedTask = {
      id: newTask._id,
      task: newTask.title,
      clientName: newTask.clientId?.name || 'Unknown',
      time: new Date(newTask.dueDate).toLocaleDateString('en-US', {
        weekday: 'short',
        hour: 'numeric',
        minute: '2-digit'
      }),
      type: newTask.type
    };

    setDashboardData((prev: any) => ({
      ...prev,
      upcomingTasks: [formattedTask, ...(prev?.upcomingTasks || []).slice(0, 4)]
    }));

    fetchAgentData(); // Sync with backend
  };

  // DERIVED DATA (FALLBACK IF LOADING OR ERROR)
 const stats = loading
  ? [
      { title: 'Active Clients', value: '...', icon: Users, color: 'text-blue-500' },
      { title: 'Properties Managed', value: '...', icon: Home, color: 'text-green-500' },
      { title: 'Deals Closed', value: '...', icon: TrendingUp, color: 'text-purple-500' },
      // { title: 'Commission Earned', value: '...', icon: DollarSign, color: 'text-orange-500' },
      // { title: 'Average Rating', value: '...', icon: Star, color: 'text-yellow-500' },
    ]
  : [
      {
        title: 'Active Clients',
        value: dashboardData?.stats.activeClients || 0,
        icon: Users,
        color: 'text-blue-500',
      },
      {
        title: 'Properties Managed',
        value: dashboardData?.stats.propertiesManaged || 0,
        icon: Home,
        color: 'text-green-500',
      },
      {
        title: 'Deals Closed',
        value: dashboardData?.stats.dealsClosed || 0,
        icon: TrendingUp,
        color: 'text-purple-500',
      },
// {
//   title: 'Commission Earned',
//   value: dashboardData?.stats.commissionEarned
//     ? formatPKR(dashboardData.stats.commissionEarned)
//     : '₹0',
//   icon: DollarSign,
//   color: 'text-orange-500',
// },
      // {
      //   title: 'Average Rating',
      //   value: dashboardData?.reviews?.avgRating ? `${dashboardData.reviews.avgRating} ★` : 'No reviews',
      //   icon: Star,
      //   color: 'text-yellow-500',
      //   subtitle: dashboardData?.reviews?.totalReviews ? `${dashboardData.reviews.totalReviews} reviews` : '',
      // },
    ];

  const recentClients = (dashboardData?.recentClients || []).slice(0, 3);
  const upcomingTasks = (dashboardData?.upcomingTasks || []).slice(0, 3);

  // Agent's own properties
  const agentProperties = (dashboardData?.properties || []).map((p: any) => ({
    id: p._id || p.id,
    title: p.title || 'Untitled Property',
    price: p.price || 0,
    location: p.location || 'Location not specified',
    images: p.images?.length > 0 ? p.images : ['/placeholder.jpg'],
    area: p.area || 0,
    bedrooms: p.bedrooms || 0,
    bathrooms: p.bathrooms || 0,
    type: p.type || 'house',
    status: p.status || 'available',
    featured: p.featured || false,
    agentName: user?.name || 'Agent',
  }));

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">

        {/* NEW: Profile Completion Reminder Banner for Agent */}
        {user && user.profileCompleted === false && (
          <Card className="mb-8 bg-yellow-100 border-yellow-300">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-yellow-800">Complete your profile</h3>
                <p className="text-sm text-yellow-700 mt-1">
                  Add your served locations, specialties, bio and photo to get more leads and appear in searches
                </p>
              </div>
              <Link to="/agent/profile-setup">
                <Button className="bg-yellow-600 hover:bg-yellow-700 text-white">
                  Complete Profile
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              Welcome back, {user?.name || 'Agent'}!
            </h1>
            <p className="text-xl text-muted-foreground">
              Manage your clients, properties & earnings efficiently
            </p>
          </div>

          <div className="flex items-center gap-3 mt-4 md:mt-0">
            <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing}>
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            {/* <NotificationBell /> */}

            <Button variant="outline" onClick={() => setIsAddClientOpen(true)}>
              <Users className="w-4 h-4 mr-2" />
              Add Client
            </Button>
            <AddClientModal
              open={isAddClientOpen}
              onOpenChange={setIsAddClientOpen}
              onSuccess={fetchAgentData}
            />

            <Link to="/add-property">
              <Button className="btn-primary">
                <Plus className="w-4 h-4 mr-2" />
                Add Property
              </Button>
            </Link>
          </div>
        </div>

        {/* STATS GRID SECTION - AB 5 CARDS HAIN */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          {stats.map((stat: any) => (
            <Card key={stat.title} className="shadow-card hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                    <p className="text-3xl font-bold">{stat.value}</p>
                    {stat.subtitle && (
                      <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
                    )}
                  </div>
                  <stat.icon className={`w-10 h-10 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* QUICK ACTIONS SECTION */}
        <Card className="mb-8 shadow-card">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Streamline your daily operations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <Button className="btn-primary h-16 text-lg">
                <Users className="w-5 h-5 mr-2" />
                Client CRM
              </Button>
              <Link to="/agent/viewings" className="w-full">
                <Button variant="outline" className="h-16 text-lg w-full justify-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  Schedule Viewing
                </Button>
              </Link>
              <Link to="/agent/market-reports" className="w-full">
                <Button variant="outline" className="h-16 text-lg w-full justify-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Market Reports
                </Button>
              </Link>
              <Button variant="outline" className="h-16 text-lg">
                <MessageCircle className="w-5 h-5 mr-2" />
                Messages
              </Button>
              {/* <Link to="/agent/reviews" className="w-full">
                <Button variant="outline" className="h-16 text-lg w-full justify-center">
                  <Star className="w-5 h-5 mr-2" />
                  Reviews
                </Button>
              </Link> */}
            </div>
          </CardContent>
        </Card>

        {/* MAIN GRID: CLIENTS + TASKS + PERFORMANCE */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">

          {/* RECENT CLIENTS SECTION */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Recent Clients</h2>
              <Link to="/agent/clients">
                <Button variant="outline" size="sm">View All</Button>
              </Link>
            </div>
            <Card className="shadow-card">
              <CardContent className="p-0">
                {recentClients.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    No clients yet
                  </div>
                ) : (
                  <div className="divide-y">
                    {recentClients.map((client: any) => (
                      <div key={client.id} className="p-5 hover:bg-muted/50 transition-colors">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                              {client.name?.[0]?.toUpperCase() || '?'}
                            </div>
                            <div>
                              <h4 className="font-semibold">{client.name || 'Unknown'}</h4>
                              <p className="text-sm text-muted-foreground">{client.type || 'Client'}</p>
                            </div>
                          </div>
                          <Badge variant={client.status === 'active' ? 'default' : 'secondary'}>
                            {client.status || 'Active'}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Last contact: {client.lastContact || 'N/A'}</span>
                          <Button size="sm" variant="outline">Contact</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* UPCOMING TASKS SECTION - FIXED WITH ERROR HANDLING */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Upcoming Tasks</h2>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setIsAddTaskOpen(true)}>
                  Add Task
                </Button>
                <Link to="/agent/tasks">
                  <Button variant="outline" size="sm">View All</Button>
                </Link>
              </div>
            </div>
            <Card className="shadow-card">
              <CardContent className="p-0">
                {upcomingTasks.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    No upcoming tasks
                  </div>
                ) : (
                  <div className="divide-y">
                    {upcomingTasks.map((task: any) => (
                      <div key={task.id} className="p-5">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-medium">{task.task || 'Untitled Task'}</h4>
                            <p className="text-sm text-muted-foreground mt-1">
                              {task.clientName || 'No Client'} • {task.time || 'N/A'}
                            </p>
                          </div>
                          <Badge variant="outline" className="ml-3">
                            {task.type || 'task'}
                          </Badge>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="mt-3"
                          onClick={async () => {
                            if (!task.id) {
                              toast({ title: 'Error', description: 'Task ID missing', variant: 'destructive' });
                              return;
                            }

                            try {
                              const token = localStorage.getItem('token');
                              await axios.put(
                                `http://localhost:5000/api/agent/tasks/${task.id}`,
                                { status: 'completed' },
                                { headers: { Authorization: `Bearer ${token}` } }
                              );
                              toast({ title: 'Success', description: 'Task marked as complete!' });
                              fetchAgentData();
                            } catch (err: any) {
                              console.error(err);
                              toast({ 
                                title: 'Error', 
                                description: err.response?.data?.message || 'Failed to mark task complete', 
                                variant: 'destructive' 
                              });
                            }
                          }}
                        >
                          Mark Complete
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <AddTaskModal
              open={isAddTaskOpen}
              onOpenChange={setIsAddTaskOpen}
              onSuccess={handleTaskCreated}
            />
          </div>

          {/* THIS MONTH PERFORMANCE */}
          <div>
            <h2 className="text-2xl font-bold mb-6">This Month Performance</h2>
            <div className="space-y-4">
              <Card className="shadow-card">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground">Properties Sold</p>
                      <p className="text-2xl font-bold text-green-600">
                        {dashboardData?.stats.soldThisMonth || 0}
                      </p>
                    </div>
                    <TrendingUp className="w-10 h-10 text-green-500" />
                  </div>
                </CardContent>
              </Card>
              <Card className="shadow-card">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground">New Clients</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {dashboardData?.stats.newClientsThisMonth || 0}
                      </p>
                    </div>
                    <Users className="w-10 h-10 text-blue-500" />
                  </div>
                </CardContent>
              </Card>
              <Card className="shadow-card">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground">Viewings Scheduled</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {dashboardData?.stats.viewingsScheduled || 0}
                      </p>
                    </div>
                    <Calendar className="w-10 h-10 text-purple-500" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

        </div>

        {/* FEATURED PROPERTIES SECTION */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Your Listed Properties</h2>
            <Link to="/my-properties">
              <Button variant="outline" size="sm">
                Manage All ({agentProperties.length})
              </Button>
            </Link>
          </div>

          {agentProperties.length === 0 ? (
            <Card className="p-12 text-center">
              <Home className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-lg text-muted-foreground">No properties listed yet</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {agentProperties.slice(0, 6).map((property: any) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AgentDashboard;
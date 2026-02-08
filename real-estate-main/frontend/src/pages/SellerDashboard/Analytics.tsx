// src/pages/Analytics.tsx
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';
import { TrendingUp, Eye, Home, Clock, Award, Filter,MessageCircle } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { format } from 'date-fns';

interface PropertyAnalytics {
  _id: string;
  title: string;
  views: number;
  inquiries: number;
  avgTimeOnPage?: number;
}

interface SummaryStats {
  totalViews: number;
  totalInquiries: number;
  topProperty: string;
  growth: number;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const Analytics: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [properties, setProperties] = useState<PropertyAnalytics[]>([]);
  const [summary, setSummary] = useState<SummaryStats | null>(null);

  const fetchAnalytics = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/dashboard/analytics', {
        headers: { Authorization: `Bearer ${token}` },
        params: { agentId: user.id, timeRange },
      });

      const data = res.data.data;
      setProperties(data.properties || []);
      setSummary(data.summary || null);
    } catch (err) {
      console.error('Analytics error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange, user?.id]);

  // Pie Chart Data
  const pieData = properties
    .filter(p => p.views > 0)
    .map(p => ({ name: p.title, value: p.views }))
    .slice(0, 5);

  // Top Performer
  const topPerformer = properties.reduce((prev, current) => 
    (prev.views > current.views) ? prev : current, properties[0] || null
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-lg">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold flex items-center gap-3">
              <TrendingUp className="w-9 h-9 text-primary" />
              Analytics Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">Track your property performance in real-time</p>
          </div>

          <div className="flex items-center gap-3">
            <Select value={timeRange} onValueChange={(v) => setTimeRange(v as any)}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 Days</SelectItem>
                <SelectItem value="30d">Last 30 Days</SelectItem>
                <SelectItem value="90d">Last 90 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Eye className="w-4 h-4" /> Total Views
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary?.totalViews?.toLocaleString() || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {summary?.growth && summary.growth > 0 ? 
                  <span className="text-green-500">+{summary.growth}%</span> : 
                  <span className="text-red-500">{summary?.growth || 0}%</span>
                } from last period
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Home className="w-4 h-4" /> Active Listings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{properties.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Properties being tracked</p>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Award className="w-4 h-4" /> Top Performer
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold line-clamp-1">
                {topPerformer?.title || 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {topPerformer?.views || 0} views
              </p>
            </CardContent>
          </Card>
          <Card className="shadow-card">
  <CardHeader className="pb-3">
    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
      <MessageCircle className="w-4 h-4" /> Total Inquiries
    </CardTitle>
  </CardHeader>
  <CardContent>
    <div className="text-2xl font-bold">{summary?.totalInquiries || 0}</div>
    <p className="text-xs text-muted-foreground mt-1">In selected period</p>
  </CardContent>
</Card>
        </div>

        {/* Charts Tabs */}
        <Tabs defaultValue="views" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-3">
            <TabsTrigger value="views">Views Distribution</TabsTrigger>
            <TabsTrigger value="pie">Top Properties</TabsTrigger>
            <TabsTrigger value="trend">Trend Over Time</TabsTrigger>
          </TabsList>

          <TabsContent value="views">
            <Card>
              <CardHeader>
                <CardTitle>Views per Property</CardTitle>
                <CardDescription>How many times each property was viewed</CardDescription>
              </CardHeader>
              <CardContent>
                {properties.length > 0 ? (
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={properties} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="title" 
                        angle={-45} 
                        textAnchor="end" 
                        height={100}
                        fontSize={12}
                      />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="views" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-96 flex items-center justify-center text-muted-foreground">
                    No data available
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pie">
            <Card>
              <CardHeader>
                <CardTitle>Top 5 Properties by Views</CardTitle>
                <CardDescription>Share of total views</CardDescription>
              </CardHeader>
              <CardContent>
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-96 flex items-center justify-center text-muted-foreground">
                    No data available
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trend">
            <Card>
              <CardHeader>
                <CardTitle>Views Trend (Mock)</CardTitle>
                <CardDescription>Daily views over selected period</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={[
                    { date: 'Mon', views: 12 },
                    { date: 'Tue', views: 19 },
                    { date: 'Wed', views: 15 },
                    { date: 'Thu', views: 25 },
                    { date: 'Fri', views: 22 },
                    { date: 'Sat', views: 30 },
                    { date: 'Sun', views: 28 },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="views" stroke="#10b981" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Property Table */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Detailed Property Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Property</th>
                    <th className="text-center py-3 px-4">Views</th>
                    <th className="text-center py-3 px-4">Inquiries</th>
                    <th className="text-center py-3 px-4">Status</th>
                  </tr>
                </thead>
                {/* Detailed Property Performance Table - Updated */}
<tbody>
  {properties.map((p) => {
    const isHot = p.views >= 20;
    return (
      <tr key={p._id} className="border-b hover:bg-muted/50">
        <td className="py-3 px-4 font-medium">{p.title}</td>
        <td className="text-center py-3 px-4 font-mono">{p.views}</td>
        <td className="text-center py-3 px-4 font-mono text-blue-600">
          {p.inquiries}
        </td>
        <td className="text-center py-3 px-4">
          <Badge 
            variant={isHot ? 'default' : 'secondary'}
            className={isHot ? 'bg-green-500 text-white' : ''}
          >
            {isHot ? 'Hot' : 'Cold'}
          </Badge>
        </td>
      </tr>
    );
  })}
</tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
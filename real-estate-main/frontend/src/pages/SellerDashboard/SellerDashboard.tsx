// src/components/dashboard/SellerDashboard.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Analytics from './Analytics.tsx';
import {
  Plus,
  Home,
  Eye,
  MessageCircle,
  DollarSign,
  TrendingUp,
  Calendar,
  RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import PropertyCard from '@/components/PropertyCard';
import { useProperty } from '@/context/PropertyContext';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { toast } from '@/hooks/use-toast';
import Inquiries from './Inquiry.tsx'; // Full Inquiries List

const SellerDashboard: React.FC = () => {
  const { properties, loading: propertyLoading, error: propertyError } = useProperty();
  const { user, isLoading: authLoading } = useAuth();

  // STATS STATE
  const [stats, setStats] = useState({
    activeListings: 0,
    totalViews: 0,
    inquiries: 0,
    avgPrice: 0,
  });

  // PERFORMANCE STATE
  const [performance, setPerformance] = useState({
    monthlyViews: 0,
    weeklyInquiries: 0,
    responseRate: 0,
  });

  // INQUIRIES STATE
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [recentInquiries, setRecentInquiries] = useState<any[]>([]);

  // REPLY MODAL
  const [replyModal, setReplyModal] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState<any>(null);
  const [replyMessage, setReplyMessage] = useState('');

  // FULL INQUIRIES MODAL
  const [showAllInquiries, setShowAllInquiries] = useState(false);

  // FILTER MY PROPERTIES
  const myProperties = properties.slice(0, 2);

  // TIME AGO FORMATTER
  const formatTimeAgo = (dateString: string): string => {
    try {
      const now = new Date();
      const created = new Date(dateString);
      if (isNaN(created.getTime())) return 'Invalid date';

      const diffMs = now.getTime() - created.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays === 0) return 'Today';
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays} days ago`;
      if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
      if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
      return `${Math.floor(diffDays / 365)} years ago`;
    } catch {
      return 'Recently';
    }
  };

  // FETCH STATS
  const fetchStats = useCallback(async () => {
    if (!user?.id) return;
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/dashboard/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(response.data.data);
    } catch (err) {
      console.error('Stats fetch error:', err);
    }
  }, [user?.id]);

  // FETCH PERFORMANCE
  const fetchPerformance = useCallback(async () => {
    if (!user?.id) return;
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/dashboard/performance', {
        headers: { Authorization: `Bearer ${token}` },
        params: { agentId: user.id },
      });
      setPerformance(response.data.data);
    } catch (err) {
      console.error('Performance fetch error:', err);
    }
  }, [user?.id]);

  // FETCH RECENT INQUIRIES → ONLY 4
  const fetchInquiries = useCallback(async () => {
    if (!user?.id) return;

    setInquiriesLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/inquiries', {
        headers: { Authorization: `Bearer ${token}` },
        params: { agentId: user.id },
      });

      const inquiries = response.data.data
        .map((inq: any) => ({
          _id: inq._id,
          property: inq.propertyId?.title || 'Unknown Property',
          buyer: inq.buyerName,
          message: inq.message,
          time: formatTimeAgo(inq.createdAt),
          status: inq.status,
          reply: inq.reply?.message || null,
          createdAt: inq.createdAt,
        }))
        .slice(0, 4); // SIRF 4 INQUIRIES

      setRecentInquiries(inquiries);
    } catch (err) {
      console.error('Inquiries fetch error:', err);
      toast({
        title: 'Error',
        description: 'Failed to load inquiries',
        variant: 'destructive',
      });
    } finally {
      setInquiriesLoading(false);
    }
  }, [user?.id]);

  // POLLING
  useEffect(() => {
    if (!user?.id) return;

    fetchStats();
    fetchInquiries();
    fetchPerformance();

    const interval = setInterval(() => {
      fetchStats();
      fetchInquiries();
      fetchPerformance();
    }, 10000);

    return () => clearInterval(interval);
  }, [user?.id, fetchStats, fetchInquiries, fetchPerformance]);

  // REPLY HANDLERS
  const handleReply = (inquiry: any) => {
    setSelectedInquiry(inquiry);
    setReplyMessage(inquiry.reply || '');
    setReplyModal(true);
  };

  const submitReply = async () => {
    if (!replyMessage.trim()) {
      toast({ title: 'Error', description: 'Reply message is required', variant: 'destructive' });
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/inquiries/${selectedInquiry._id}/reply`,
        { message: replyMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast({ title: 'Reply Sent!', description: 'Inquiry marked as replied.' });
      setReplyModal(false);
      fetchInquiries();
      fetchPerformance();
    } catch (err: any) {
      toast({
        title: 'Failed',
        description: err.response?.data?.message || 'Could not send reply',
        variant: 'destructive',
      });
    }
  };

  // STATS DATA
  const statsData = [
    { title: 'Active Listings', value: stats.activeListings, icon: Home, color: 'text-blue-500' },
    { title: 'Total Views', value: stats.totalViews, icon: Eye, color: 'text-green-500' },
    { title: 'Inquiries', value: stats.inquiries, icon: MessageCircle, color: 'text-purple-500' },
    {
      title: 'Avg. Price',
      value: stats.avgPrice ? `$${Math.round(stats.avgPrice / 1000)}K` : '$0K',
      icon: DollarSign,
      color: 'text-orange-500',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">

        {/* NEW: Profile Completion Reminder Banner for Seller */}
     {user && !user.profileCompleted && (
  <Card className="mb-8 bg-yellow-100 border-yellow-300">
    <CardContent className="p-6 flex items-center justify-between">
      <div>
        <h3 className="text-lg font-semibold text-yellow-800">Complete your profile</h3>
        <p className="text-sm text-yellow-700 mt-1">
          Add your details to attract more buyers
        </p>
      </div>
      <Link to="/seller/profile-setup">
        <Button className="bg-yellow-600 hover:bg-yellow-700 text-white">
          Complete Profile
        </Button>
      </Link>
    </CardContent>
  </Card>
)}

        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              {user?.name || 'Seller'}'s Dashboard
            </h1>
            <p className="text-xl text-muted-foreground">Manage properties & track performance</p>
          </div>
          <Link to="/add-property">
            <Button className="btn-primary mt-4 md:mt-0">
              <Plus className="w-4 h-4 mr-2" /> Add New Property
            </Button>
          </Link>
        </div>

        {/* LOADING / ERROR */}
        {authLoading && (
          <Card className="mb-8 p-4 text-center">
            <p>Loading user data...</p>
          </Card>
        )}
        {!authLoading && !user && (
          <Card className="mb-8 p-4 bg-destructive/10 text-destructive">
            <p>Please log in to view your dashboard</p>
          </Card>
        )}
        {!authLoading && user && propertyError && (
          <Card className="mb-8 p-4 bg-destructive/10 text-destructive">
            <p>{propertyError}</p>
          </Card>
        )}
        {!authLoading && user && propertyLoading && (
          <Card className="mb-8 p-4 text-center">
            <p>Loading properties...</p>
          </Card>
        )}

        {/* STATS GRID */}
        {!authLoading && user && !propertyLoading && !propertyError && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statsData.map((stat) => (
              <Card key={stat.title} className="shadow-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                      <p className="text-3xl font-bold">{stat.value}</p>
                    </div>
                    <stat.icon className={`w-8 h-8 ${stat.color}`} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* QUICK ACTIONS */}
        {!authLoading && user && (
          <Card className="mb-8 shadow-card">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Manage your listings efficiently</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Link to="/add-property">
                  <Button className="w-full btn-primary h-16 text-lg">
                    <Plus className="w-5 h-5 mr-2" /> Add Property
                  </Button>
                </Link>
                <Link to="/analytics">
                  <Button variant="outline" className="w-full h-16 text-lg">
                    <TrendingUp className="w-5 h-5 mr-2" /> View Analytics
                  </Button>
                </Link>
                {/* <Link to="/viewings">
                <Button variant="outline" className="w-full h-16 text-lg">
                  <Calendar className="w-5 h-5 mr-2" /> Manage Viewings
                </Button></Link> */}
                {/* <Button variant="outline" className="w-full h-16 text-lg">
                  <MessageCircle className="w-5 h-5 mr-2" /> Messages
                </Button> */}
              </div>
            </CardContent>
          </Card>
        )}

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* MY PROPERTIES */}
          {!authLoading && user && (
            // MY PROPERTIES SECTION — bas itna kar de
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">My Properties</h2>
                <Link to="/my-properties">
                  <Button variant="outline" size="sm">View All</Button>
                </Link>
              </div>

              {!propertyLoading && !propertyError && properties.length > 0 ? (
                <div className="space-y-4">
                  {properties.slice(0, 2).map((property) => (
                    <div key={property.id} className="relative">
                      <PropertyCard property={property} />
                      <div className="absolute top-4 right-4 flex gap-2">
                        <Link to={`/edit-property/${property.id}`}>
                          <Button size="sm" variant="outline" className="bg-white/90">
                            Edit
                          </Button>
                        </Link>
                        <Button size="sm" variant="outline" className="bg-white/90">
                          Analytics
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : !propertyLoading && !propertyError ? (
                <Card className="p-8 text-center">
                  <Home className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No properties listed yet</h3>
                  <p className="text-muted-foreground mb-4">Start by adding your first property</p>
                  <Link to="/add-property">
                    <Button className="btn-primary">
                      <Plus className="w-4 h-4 mr-2" /> Add Property
                    </Button>
                  </Link>
                </Card>
              ) : null}
            </div>
          )}

          {/* RECENT INQUIRIES — ONLY 4 */}
          {!authLoading && user && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Recent Inquiries</h2>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={fetchInquiries}
                    disabled={inquiriesLoading}
                  >
                    <RefreshCw className={`w-4 h-4 mr-1 ${inquiriesLoading ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="font-medium"
                    onClick={() => setShowAllInquiries(true)}
                  >
                    View All Inquiries
                  </Button>
                </div>
              </div>

              {inquiriesLoading && recentInquiries.length === 0 ? (
                <Card className="p-8 text-center">
                  <p>Loading inquiries...</p>
                </Card>
              ) : recentInquiries.length > 0 ? (
                <Card className="shadow-card">
                  <CardContent className="p-0">
                    <div className="space-y-0">
                      {recentInquiries.map((inquiry) => (
                        <div key={inquiry._id} className="p-4 border-b border-border last:border-0">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <h4 className="font-semibold text-sm">{inquiry.property}</h4>
                              <p className="text-sm text-muted-foreground">From: {inquiry.buyer}</p>
                            </div>
                            <Badge
                              variant={inquiry.status === 'new' ? 'default' : 'secondary'}
                              className={
                                inquiry.status === 'new'
                                  ? 'bg-red-500 text-white'
                                  : inquiry.status === 'replied'
                                    ? 'bg-green-500 text-white'
                                    : 'bg-gray-500 text-white'
                              }
                            >
                              {inquiry.status.charAt(0).toUpperCase() + inquiry.status.slice(1)}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                            {inquiry.message}
                          </p>
                          {inquiry.reply && (
                            <div className="bg-muted/50 p-2 rounded text-xs mb-2">
                              <strong>Your Reply:</strong> {inquiry.reply}
                            </div>
                          )}
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-muted-foreground">{inquiry.time}</span>
                            {inquiry.status === 'new' && (
                              <Button size="sm" variant="outline" onClick={() => handleReply(inquiry)}>
                                Reply
                              </Button>
                            )}
                            {inquiry.status === 'replied' && (
                              <Button size="sm" variant="ghost" onClick={() => handleReply(inquiry)}>
                                View Reply
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="p-8 text-center">
                  <MessageCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No inquiries yet</h3>
                  <p className="text-muted-foreground">Get your first lead!</p>
                </Card>
              )}
            </div>
          )}
        </div>

        {/* REPLY MODAL */}
        {replyModal && selectedInquiry && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>Reply to Inquiry</CardTitle>
                <CardDescription>
                  Property: <strong>{selectedInquiry.property}</strong>
                  <br />
                  From: <strong>{selectedInquiry.buyer}</strong>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-muted-foreground p-3 bg-muted/30 rounded">
                  <strong>Original Message:</strong> {selectedInquiry.message}
                </div>
                <Textarea
                  placeholder="Write your reply here..."
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  rows={5}
                  className="resize-none"
                />
                <div className="flex gap-2">
                  <Button onClick={submitReply} className="flex-1">
                    Send Reply
                  </Button>
                  <Button variant="outline" onClick={() => setReplyModal(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* FULL INQUIRIES MODAL */}
        {showAllInquiries && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <Card className="w-full max-w-5xl max-h-[90vh] overflow-y-auto">
              <CardHeader className="sticky top-0 bg-background border-b z-10">
                <div className="flex justify-between items-center">
                  <CardTitle>All Inquiries</CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowAllInquiries(false)}
                  >
                    ×
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <Inquiries onClose={() => setShowAllInquiries(false)} />
              </CardContent>
            </Card>
          </div>
        )}

        {/* PERFORMANCE OVERVIEW */}
        {!authLoading && user && (
          <Card className="mt-8 shadow-card">
            <CardHeader>
              <CardTitle>Performance Overview</CardTitle>
              <CardDescription>Track how your properties are performing</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-primary mb-1">
                    {performance.monthlyViews.toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Views This Month</div>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-green-500 mb-1">
                    {performance.weeklyInquiries}
                  </div>
                  <div className="text-sm text-muted-foreground">New Inquiries This Week</div>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-500 mb-1">
                    {performance.responseRate}%
                  </div>
                  <div className="text-sm text-muted-foreground">Response Rate</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default SellerDashboard;
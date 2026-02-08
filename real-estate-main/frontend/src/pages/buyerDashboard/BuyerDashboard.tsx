// src/components/sellerDashboard/BuyerDashboard.tsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Search, TrendingUp, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import PropertyCard from '@/components/PropertyCard';
import { useProperty } from '@/context/PropertyContext';
import { useAuth } from '@/context/AuthContext';
import BuyerInquiries from './BuyerInquiries';
import BuyerInquiriesList from './BuyerInquiriesList';
import axios from 'axios';

const BuyerDashboard: React.FC = () => {
  const { properties, savedProperties } = useProperty();
  const { user } = useAuth();

  // ==================================================================
  // INQUIRIES SECTION STATES
  // ==================================================================
  const [showAllInquiries, setShowAllInquiries] = useState(false);

  // ==================================================================
  // DASHBOARD STATS SECTION STATES (SAVED, SEARCHES, INQUIRIES, ALERTS)
  // ==================================================================
  const [dashboardStats, setDashboardStats] = useState({
    savedProperties: 0,
    recentSearches: 0,
    inquiriesSent: 0,
    marketAlerts: 0,
  });
// Add this useEffect — SAVED COUNT KO INSTANT UPDATE KARNE KE LIYE
useEffect(() => {
  setDashboardStats(prev => ({
    ...prev,
    savedProperties: savedProperties.length  // ← YEH INSTANT SYNC KAREGA
  }));
}, [savedProperties.length]);
  // ==================================================================
  // RECENT ACTIVITY SECTION STATES (FULLY DYNAMIC)
  // ==================================================================
  const [activityLog, setActivityLog] = useState<any[]>([]);           // ← Renamed to avoid conflict
  const [loadingActivity, setLoadingActivity] = useState(true);

  // ==================================================================
  // DERIVED DATA (SAVED PROPERTIES + RECOMMENDATIONS)
  // ==================================================================
  const savedPropertiesData = properties.filter(p => savedProperties.includes(p.id));
  const recommendations = properties.filter(p => p.featured).slice(0, 3);

  // // ==================================================================
// FETCH DASHBOARD SUMMARY STATS FROM BACKEND
// ==================================================================
useEffect(() => {
  const fetchDashboardStats = async () => {
    if (!user || user.role !== 'buyer') return;

    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/buyer/dashboard/summary', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        setDashboardStats(prev => ({
          ...prev,
          recentSearches: res.data.data.recentSearches,
          inquiriesSent: res.data.data.inquiriesSent,
          marketAlerts: res.data.data.marketAlerts,
          // savedProperties backend se nahi, context se aayega ab
        }));
      }
    } catch (err) {
      console.log('Failed to load dashboard stats');
      // Fallback sirf non-saved fields ke liye
      setDashboardStats(prev => ({
        ...prev,
        recentSearches: 5,
        inquiriesSent: 8,
        marketAlerts: 3,
      }));
    }
  };

  fetchDashboardStats();
}, [user]);  // ← savedProperties.length hata diya, ab alag useEffect hai
  // ==================================================================
  // FETCH RECENT ACTIVITY (INQUIRIES + SEARCHES + SAVES)
  // ==================================================================
  useEffect(() => {
    const fetchRecentActivity = async () => {
      if (!user || user.role !== 'buyer') return;

      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/buyer/recent-activity', {
          headers: { Authorization: `Bearer ${token}` },
        });

        setActivityLog(res.data.data || []);
      } catch (err) {
        console.log('Failed to load recent activity, showing fallback');
        setActivityLog([
          { action: 'Viewed', property: 'Luxury Villa in DHA', time: new Date(Date.now() - 2*60*60*1000), type: 'view' },
          { action: 'Saved', property: '3 Bed Apartment', time: new Date(Date.now() - 24*60*60*1000), type: 'save' },
          { action: 'Inquired', property: 'Commercial Plot', time: new Date(Date.now() - 3*24*60*60*1000), type: 'inquiry' },
        ]);
      } finally {
        setLoadingActivity(false);
      }
    };

    fetchRecentActivity();
  }, [user]);

  // ==================================================================
  // HELPER: FORMAT TIME AGO (FOR RECENT ACTIVITY)
  // ==================================================================
  const formatTimeAgo = (date: string | Date) => {
    const now = new Date();
    const past = new Date(date);
    const diffMs = now.getTime() - past.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return past.toLocaleDateString();
  };

  // ==================================================================
  // DYNAMIC STATS FOR TOP CARDS
  // ==================================================================
  const stats = [
   { 
    title: 'Saved Properties', 
    value: dashboardStats.savedProperties,  // ← Ab ye instant update hoga
    icon: Heart, 
    color: 'text-red-500' 
  },
    { title: 'Recent Searches', value: dashboardStats.recentSearches, icon: Search, color: 'text-blue-500' },
    { title: 'Inquiries Sent', value: dashboardStats.inquiriesSent, icon: MessageCircle, color: 'text-green-500' },
    { title: 'Market Alerts', value: dashboardStats.marketAlerts, icon: TrendingUp, color: 'text-purple-500' },
  ];


  // ADD THIS useEffect — MyProfile se wapas aane pe saved count fresh karega
useEffect(() => {
  if (!user) return;

  // Jab user update ho (MyProfile se aane pe), savedProperties context se fresh count le lo
  setDashboardStats(prev => ({
    ...prev,
    savedProperties: savedProperties.length
  }));
}, [user, savedProperties.length]); // ← Dono dependencies daal do
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">

        {/* NEW: Profile Completion Reminder Banner for Buyer */}
     {user && !user.profileCompleted && (
  <Card className="mb-8 bg-yellow-100 border-yellow-300">
    <CardContent className="p-6 flex items-center justify-between">
      <div>
        <h3 className="text-lg font-semibold text-yellow-800">Complete your profile</h3>
        <p className="text-sm text-yellow-700 mt-1">
          Add your preferences to get personalized property recommendations
        </p>
      </div>
      <Link to="/buyer/profile-setup">
        <Button className="bg-yellow-600 hover:bg-yellow-700 text-white">
          Complete Profile
        </Button>
      </Link>
    </CardContent>
  </Card>
)}
        {/* ================================================================== */}
        {/* HEADER SECTION */}
        {/* ================================================================== */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-xl text-muted-foreground">
            Here's what's happening with your property search
          </p>
        </div>

        {/* ================================================================== */}
        {/* STATS GRID SECTION (4 CARDS) */}
        {/* ================================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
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

        {/* ================================================================== */}
        {/* QUICK ACTIONS SECTION */}
        {/* ================================================================== */}
        <Card className="mb-8 shadow-card">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Get started with your property search</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link to="/listings">
                <Button className="w-full btn-primary h-16 text-lg">
                  <Search className="w-5 h-5 mr-2" /> Search Properties
                </Button>
              </Link>
             <Link to="/market-insights">
  <Button variant="outline" className="w-full h-16 text-lg">
    <TrendingUp className="w-5 h-5 mr-2" /> Market Insights
  </Button>
</Link>
           <Link to="/find-agent">
  <Button variant="outline" className="w-full h-16 text-lg">
    <MessageCircle className="w-5 h-5 mr-2" />
    Contact Agent
  </Button>
</Link>
            </div>
          </CardContent>
        </Card>

        {/* ================================================================== */}
        {/* SAVED PROPERTIES + RECOMMENDATIONS (2 COLUMNS) */}
        {/* ================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* SAVED PROPERTIES SECTION */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Saved Properties</h2>
              <Link to="/saved">
                <Button variant="outline" size="sm">View All</Button>
              </Link>
            </div>

            {savedProperties.length === 0 ? (
              <Card className="p-8 text-center">
                <Heart className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No saved properties yet</h3>
                <p className="text-muted-foreground mb-4">Start saving properties you're interested in</p>
                <Link to="/listings">
                  <Button className="btn-primary">Browse Properties</Button>
                </Link>
              </Card>
            ) : savedPropertiesData.length > 0 ? (
              <div className="space-y-4">
                {savedPropertiesData.slice(0, 2).map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
                {savedPropertiesData.length > 2 && (
                  <div className="text-center pt-4">
                    <Link to="/saved">
                      <Button variant="link" className="text-primary">
                        View all {savedPropertiesData.length} saved properties →
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">Loading your saved properties...</p>
              </Card>
            )}
          </div>

          {/* RECOMMENDATIONS SECTION */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Recommended for You</h2>
              <Button variant="outline" size="sm">
                <RefreshCw className="w-4 h-4 mr-1" /> Refresh
              </Button>
            </div>
            <div className="space-y-4">
              {recommendations.slice(0, 2).map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          </div>
        </div>

        {/* ================================================================== */}
        {/* MY INQUIRIES SECTION */}
        {/* ================================================================== */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">My Inquiries</h2>
            <Button variant="outline" size="sm" onClick={() => setShowAllInquiries(true)}>
              View All
            </Button>
          </div>
          <div className="space-y-4">
            <BuyerInquiries limit={5} />
          </div>
        </div>

        {/* ================================================================== */}
        {/* ALL INQUIRIES MODAL */}
        {/* ================================================================== */}
        {showAllInquiries && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <Card className="w-full max-w-5xl max-h-[90vh] overflow-y-auto">
              <CardHeader className="sticky top-0 bg-background border-b z-10">
                <div className="flex justify-between items-center">
                  <CardTitle>All Inquiries</CardTitle>
                  <Button variant="ghost" size="icon" onClick={() => setShowAllInquiries(false)}>
                    ×
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <BuyerInquiriesList onClose={() => setShowAllInquiries(false)} />
              </CardContent>
            </Card>
          </div>
        )}

        {/* ================================================================== */}
        {/* RECENT ACTIVITY SECTION (FULLY DYNAMIC + BEAUTIFUL) */}
        {/* ================================================================== */}
       {/* RECENT ACTIVITY SECTION (FULLY DYNAMIC + BEAUTIFUL) */}
<div className="mt-8">
  <Card className="shadow-card">
    <CardHeader>
      <CardTitle>Recent Activity</CardTitle>
      <CardDescription>Your latest actions across the platform</CardDescription>
    </CardHeader>
    <CardContent>
      {loadingActivity ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="flex items-center justify-between py-3">
              <div className="bg-gray-200 h-4 w-64 rounded animate-pulse" />
              <div className="bg-gray-200 h-4 w-20 rounded animate-pulse" />
            </div>
          ))}
        </div>
      ) : activityLog.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">No recent activity</p>
      ) : (
        <div className="space-y-4">
          {/* YE LINE ADD KAR DO — SIRF LAST 6 ACTIVITIES DIKHAO */}
          {activityLog.slice(0, 6).map((activity, index) => (
            <div key={index} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <div className="flex items-center gap-3">
                {activity.type === 'inquiry' && <MessageCircle className="w-4 h-4 text-green-600" />}
                {activity.type === 'search' && <Search className="w-4 h-4 text-blue-600" />}
                {activity.type === 'save' && <Heart className="w-4 h-4 text-red-600" />}
                {(activity.type === 'view' || !activity.type) && <Search className="w-4 h-4 text-gray-600" />}
                <div>
                  <span className="font-medium">{activity.action || 'Performed action on'}</span>
                  <span className="text-muted-foreground"> {activity.property}</span>
                </div>
              </div>
              <span className="text-sm text-muted-foreground">
                {formatTimeAgo(activity.time)}
              </span>
            </div>
          ))}

          {/* Optional: Agar 6 se zyada hain to "View More" dikhao */}
          {/* {activityLog.length > 6 && (
            <div className="text-center pt-4">
              <Button variant="link" size="sm" className="text-primary">
                View all activity →
              </Button>
            </div>
          )} */}
        </div>
      )}
    </CardContent>
  </Card>
</div>

      </div>
    </div>
  );
};

export default BuyerDashboard;
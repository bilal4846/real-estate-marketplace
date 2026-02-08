// src/components/dashboard/BuyerInquiries.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw, MessageCircle, Home, User, Calendar, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';

interface Inquiry {
  _id: string;
  propertyId: {
    _id: string;
    title: string;
    images: string[];
  };
  message: string;
  reply?: {
    message: string;
    repliedAt: string;
  };
  status: 'new' | 'replied' | 'closed';
  createdAt: string;
}

interface BuyerInquiriesProps {
  limit?: number; // optional limit jaise seller mein 4
}

const BuyerInquiries: React.FC<BuyerInquiriesProps> = ({ limit }) => {
  const { user } = useAuth();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays} days ago`;
    return new Date(dateString).toLocaleDateString();
  };

  const fetchBuyerInquiries = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/inquiries/buyer', {
        headers: { Authorization: `Bearer ${token}` },
      });

      let data = res.data.data;

      // Agar limit hai to sirf utni hi dikhao
      if (limit) {
        data = data.slice(0, limit);
      }

      setInquiries(data);
    } catch (err: any) {
      toast({
        title: 'Error',
        description: 'Failed to load your inquiries',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [user, limit]);

    useEffect(() => {
    fetchBuyerInquiries();
  }, [fetchBuyerInquiries]);

  if (loading) {
    return (
      <Card className="p-8 text-center">
        <p>Loading your inquiries...</p>
      </Card>
    );
  }

  if (inquiries.length === 0) {
    return (
      <Card className="p-12 text-center">
        <MessageCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
        <h3 className="text-xl font-semibold mb-2">No inquiries sent yet</h3>
        <p className="text-muted-foreground">Start contacting sellers about properties you like!</p>
      </Card>
    );
  }

  return (
   <Card className="shadow-card">
      <CardContent className="p-0">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold text-lg">Your Inquiries</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={fetchBuyerInquiries}
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <div className="divide-y">
          {inquiries.map((inq) => (
            <div key={inq._id} className="p-5 hover:bg-muted/30 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Home className="w-4 h-4 text-primary" />
                    <h4 className="font-medium text-sm">{inq.propertyId.title}</h4>
                  </div>

                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    "{inq.message}"
                  </p>

                  {inq.reply && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm">
                      <p className="font-medium text-green-800 flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" />
                        Seller Replied:
                      </p>
                      <p className="text-green-700 mt-1">{inq.reply.message}</p>
                      <p className="text-xs text-green-600 mt-2">
                        {formatTimeAgo(inq.reply.repliedAt)}
                      </p>
                    </div>
                  )}

                  {!inq.reply && inq.status === 'new' && (
                    <Badge variant="secondary" className="text-xs">
                      Waiting for reply
                    </Badge>
                  )}

                  <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatTimeAgo(inq.createdAt)}
                    </span>
                    <Badge
                      variant={inq.status === 'replied' ? 'default' : 'secondary'}
                      className={inq.status === 'replied' ? 'bg-green-500 text-white' : ''}
                    >
                      {inq.status}
                    </Badge>
                  </div>
                </div>

                {/* Property thumbnail */}
                {inq.propertyId.images[0] && (
                  <img
                    src={inq.propertyId.images[0]}
                    alt="property"
                    className="w-20 h-20 object-cover rounded-lg"
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        {!limit && inquiries.length > 4 && (
          <div className="p-4 border-t text-center">
            <Button variant="outline" size="sm">
              View All Inquiries
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Default export
export default BuyerInquiries;
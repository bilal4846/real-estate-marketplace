// src/components/buyer/BuyerInquiriesList.tsx
import React, { useEffect, useState } from 'react';
import {
  Search,
  Filter,
  MessageCircle,
  Calendar,
  Home,
  User,
  CheckCircle,
  ArrowLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { toast } from '@/hooks/use-toast';

interface Inquiry {
  _id: string;
  propertyTitle: string;
  propertyId: string;
  message: string;
  status: 'new' | 'replied' | 'closed';
  createdAt: string;
  reply?: { message: string; repliedAt: string };
  propertyImage?: string;
}

interface BuyerInquiriesListProps {
  onClose: () => void;
}

const BuyerInquiriesList: React.FC<BuyerInquiriesListProps> = ({ onClose }) => {
  const { user } = useAuth();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [filtered, setFiltered] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'replied' | 'closed'>('all');

  const formatTimeAgo = (date: string) => {
    const now = new Date();
    const d = new Date(date);
    const diff = now.getTime() - d.getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return d.toLocaleDateString();
  };

  useEffect(() => {
    const fetch = async () => {
      if (!user) return;
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/inquiries/buyer', {
          headers: { Authorization: `Bearer ${token}` },
        });

        const formatted = res.data.data.map((i: any) => ({
          _id: i._id,
          propertyTitle: i.propertyId?.title || 'Unknown Property',
          propertyId: i.propertyId?._id,
          message: i.message,
          status: i.status,
          createdAt: i.createdAt,
          reply: i.reply,
          propertyImage: i.propertyId?.images?.[0],
        }));

        setInquiries(formatted);
        setFiltered(formatted);
      } catch (err) {
        toast({ title: 'Error', description: 'Failed to load inquiries', variant: 'destructive' });
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [user]);

  useEffect(() => {
    let list = inquiries;
    if (searchTerm) {
      list = list.filter(i =>
        i.propertyTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        i.message.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (statusFilter !== 'all') {
      list = list.filter(i => i.status === statusFilter);
    }
    setFiltered(list);
  }, [searchTerm, statusFilter, inquiries]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onClose}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold">My Inquiries</h2>
            <p className="text-muted-foreground">Track all your property inquiries</p>
          </div>
        </div>
        <Badge variant="outline" className="text-lg px-3 py-1">
          {inquiries.length} Total
        </Badge>
      </div>

      {/* Search + Filter */}
      <Card className="shadow-card">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search by property or message..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={v => setStatusFilter(v as any)}>
              <SelectTrigger className="w-full md:w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="new">Pending</SelectItem>
                <SelectItem value="replied">Replied</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* List */}
      {loading ? (
        <Card className="p-12 text-center"><p>Loading...</p></Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <MessageCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-xl font-semibold mb-2">No inquiries found</h3>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filtered.map(inq => (
            <Card key={inq._id} className="shadow-card hover:shadow-lg transition-shadow">
              <CardContent className="p-5">
                <div className="flex flex-col lg:flex-row gap-5">
                  {inq.propertyImage && (
                    <img src={inq.propertyImage} alt="" className="w-32 h-32 object-cover rounded-lg" />
                  )}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-semibold text-lg flex items-center gap-2">
                          <Home className="w-5 h-5 text-primary" />
                          {inq.propertyTitle}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          <Calendar className="w-4 h-4 inline mr-1" />
                          {formatTimeAgo(inq.createdAt)}
                        </p>
                      </div>
                      <Badge variant={inq.status === 'replied' ? 'default' : 'secondary'}
                        className={inq.status === 'replied' ? 'bg-green-500 text-white' : inq.status === 'new' ? 'bg-orange-500 text-white' : ''}>
                        {inq.status === 'new' ? 'Pending' : inq.status.charAt(0).toUpperCase() + inq.status.slice(1)}
                      </Badge>
                    </div>

                    <p className="bg-muted/50 p-3 rounded-lg text-sm">{inq.message}</p>

                    {inq.reply && (
                      <div className="bg-green-50 border border-green-200 p-3 rounded-lg text-sm">
                        <p className="font-medium text-green-800 flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" /> Seller Reply:
                        </p>
                        <p className="text-green-700 mt-1">{inq.reply.message}</p>
                        <p className="text-xs text-green-600 mt-1">
                          {formatTimeAgo(inq.reply.repliedAt)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default BuyerInquiriesList;
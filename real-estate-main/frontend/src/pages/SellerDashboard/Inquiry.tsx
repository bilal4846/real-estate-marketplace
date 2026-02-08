// src/components/inquiries/InquiriesList.tsx
import React, { useEffect, useState } from 'react';
import {
  Search,
  Filter,
  MessageCircle,
  Calendar,
  User,
  Home,
  CheckCircle,
  Clock,
  ArrowLeft, // ADDED
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { toast } from '@/hooks/use-toast';

interface Inquiry {
  _id: string;
  property: string;
  buyer: string;
  buyerEmail: string;
  message: string;
  status: 'new' | 'replied' | 'closed';
  createdAt: string;
  reply?: {
    message: string;
    repliedAt: string;
  };
}

interface InquiriesListProps {
  onClose: () => void; // REQUIRED PROP
}

const Inquiries: React.FC<InquiriesListProps> = ({ onClose }) => {
  const { user } = useAuth();

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [filteredInquiries, setFilteredInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'replied' | 'closed'>('all');

  const [replyModal, setReplyModal] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [replyMessage, setReplyMessage] = useState('');

  const formatTimeAgo = (dateString: string): string => {
    try {
      const now = new Date();
      const created = new Date(dateString);
      const diffMs = now.getTime() - created.getTime();
      const diffDays = Math.floor(diffMs / 86400000);
      if (diffDays === 0) return 'Today';
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays} days ago`;
      if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
      return `${Math.floor(diffDays / 30)} months ago`;
    } catch {
      return 'Recently';
    }
  };

  const fetchInquiries = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/inquiries', {
        headers: { Authorization: `Bearer ${token}` },
        params: { agentId: user.id },
      });

      const formatted = response.data.data.map((inq: any) => ({
        _id: inq._id,
        property: inq.propertyId?.title || 'Unknown Property',
        buyer: inq.buyerName,
        buyerEmail: inq.buyerEmail,
        message: inq.message,
        status: inq.status,
        createdAt: inq.createdAt,
        reply: inq.reply || null,
      }));

      setInquiries(formatted);
      setFilteredInquiries(formatted);
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to load inquiries', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, [user?.id]);

  useEffect(() => {
    let filtered = inquiries;
    if (searchTerm) {
      filtered = filtered.filter(
        (i) =>
          i.property.toLowerCase().includes(searchTerm.toLowerCase()) ||
          i.buyer.toLowerCase().includes(searchTerm.toLowerCase()) ||
          i.message.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (statusFilter !== 'all') {
      filtered = filtered.filter((i) => i.status === statusFilter);
    }
    setFilteredInquiries(filtered);
  }, [searchTerm, statusFilter, inquiries]);

  const openReplyModal = (inquiry: Inquiry) => {
    setSelectedInquiry(inquiry);
    setReplyMessage(inquiry.reply?.message || '');
    setReplyModal(true);
  };

  const submitReply = async () => {
    if (!replyMessage.trim()) {
      toast({ title: 'Error', description: 'Reply is required', variant: 'destructive' });
      return;
    }
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/inquiries/${selectedInquiry?._id}/reply`,
        { message: replyMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast({ title: 'Reply Sent!', description: 'Inquiry updated.' });
      setReplyModal(false);
      fetchInquiries();
    } catch (err: any) {
      toast({ title: 'Failed', description: err.response?.data?.message || 'Error', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER WITH BACK BUTTON */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="hover:bg-muted"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold">All Inquiries</h2>
            <p className="text-muted-foreground">Manage and respond to buyer inquiries</p>
          </div>
        </div>
        <Badge variant="outline" className="text-lg px-3 py-1">
          {inquiries.length} Total
        </Badge>
      </div>

      {/* SEARCH & FILTER */}
      <Card className="shadow-card">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                placeholder="Search by property, buyer, or message..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
              <SelectTrigger className="w-full md:w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="replied">Replied</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* INQUIRIES LIST */}
      {loading ? (
        <Card className="p-8 text-center">
          <p>Loading inquiries...</p>
        </Card>
      ) : filteredInquiries.length > 0 ? (
        <div className="grid gap-4">
          {filteredInquiries.map((inquiry) => (
            <Card key={inquiry._id} className="shadow-card hover:shadow-lg transition-shadow">
              <CardContent className="p-5">
                <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between flex-wrap gap-2">
                      <div>
                        <h3 className="font-semibold text-lg flex items-center gap-2">
                          <Home className="w-5 h-5 text-primary" />
                          {inquiry.property}
                        </h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                          <User className="w-4 h-4" />
                          {inquiry.buyer} • {inquiry.buyerEmail}
                        </p>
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

                    <p className="text-sm text-foreground bg-muted/50 p-3 rounded-lg">
                      {inquiry.message}
                    </p>

                    {inquiry.reply && (
                      <div className="bg-green-50 border border-green-200 p-3 rounded-lg text-sm">
                        <p className="font-medium text-green-800 mb-1">Your Reply:</p>
                        <p className="text-green-700">{inquiry.reply.message}</p>
                        <p className="text-xs text-green-600 mt-1">
                          Replied {formatTimeAgo(inquiry.reply.repliedAt)}
                        </p>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      {formatTimeAgo(inquiry.createdAt)}
                    </div>
                  </div>

                  <div className="flex gap-2 lg:flex-col">
                    {inquiry.status === 'new' && (
                      <Button size="sm" onClick={() => openReplyModal(inquiry)}>
                        <MessageCircle className="w-4 h-4 mr-1" />
                        Reply
                      </Button>
                    )}
                    {inquiry.status === 'replied' && (
                      <Button size="sm" variant="outline" onClick={() => openReplyModal(inquiry)}>
                        <CheckCircle className="w-4 h-4 mr-1" />
                        View Reply
                      </Button>
                    )}
                    {inquiry.status === 'closed' && (
                      <Button size="sm" variant="ghost" disabled>
                        <Clock className="w-4 h-4 mr-1" />
                        Closed
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <MessageCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-xl font-semibold mb-2">No inquiries found</h3>
          <p className="text-muted-foreground">
            {searchTerm || statusFilter !== 'all'
              ? 'Try adjusting your search or filter'
              : 'You have no inquiries yet'}
          </p>
        </Card>
      )}

      {/* REPLY MODAL */}
      {replyModal && selectedInquiry && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <CardHeader>
              <CardTitle>Reply to Inquiry</CardTitle>
              <CardDescription>
                <strong>Property:</strong> {selectedInquiry.property}<br />
                <strong>From:</strong> {selectedInquiry.buyer}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 bg-muted/30 rounded text-sm">
                <strong>Original Message:</strong> {selectedInquiry.message}
              </div>
              <Textarea
                placeholder="Write your reply..."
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
    </div>
  );
};

export default Inquiries;
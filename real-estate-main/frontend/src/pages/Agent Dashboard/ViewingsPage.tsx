// src/pages/agent/ViewingsPage.tsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format, isToday, isPast, startOfDay } from 'date-fns';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';

import {
  Plus,
  Edit3,
  Trash2,
  CalendarDays,
  Clock,
  User,
  MapPin,
  Search,
} from 'lucide-react';

import { AddTaskModal } from './Tasks/AddTaskModal.tsx';

interface Viewing {
  id: string;
  title: string;
  dueDate: string;
  notes: string;
  status: 'pending' | 'completed';
  clientName: string;
}

const ViewingsPage: React.FC = () => {
  const { user } = useAuth();
  const [viewings, setViewings] = useState<Viewing[]>([]);
  const [filteredViewings, setFilteredViewings] = useState<Viewing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'today' | 'past'>('upcoming');
  const [addOpen, setAddOpen] = useState(false);

  const fetchViewings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/agent/tasks', {
        headers: { Authorization: `Bearer ${token}` },
        params: { type: 'viewing' }, // sirf viewing tasks
      });

      if (res.data.success) {
        const data = res.data.data.filter((t: any) => t.type === 'viewing');
        setViewings(data);
        setFilteredViewings(data);
      }
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to load viewings',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'agent') fetchViewings();
  }, [user]);

  // Search + Filter
  useEffect(() => {
    let filtered = viewings;

    if (search) {
      filtered = filtered.filter(v =>
        v.title.toLowerCase().includes(search.toLowerCase()) ||
        v.clientName.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (filter === 'today') {
      filtered = filtered.filter(v => isToday(new Date(v.dueDate)));
    } else if (filter === 'upcoming') {
      filtered = filtered.filter(v => !isPast(new Date(v.dueDate)) && !isToday(new Date(v.dueDate)));
    } else if (filter === 'past') {
      filtered = filtered.filter(v => isPast(startOfDay(new Date(v.dueDate))) && v.status === 'completed');
    }

    setFilteredViewings(filtered);
  }, [search, filter, viewings]);

  const handleViewingCreated = () => {
    fetchViewings();
    toast({ title: 'Success', description: 'Viewing scheduled!' });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold">Scheduled Viewings</h1>
            <p className="text-muted-foreground mt-2">Manage all your property viewing appointments</p>
          </div>

          <Dialog open={addOpen} onOpenChange={setAddOpen}>
  <DialogTrigger asChild>
    <Button size="lg">
      <Plus className="w-5 h-5 mr-2" />
      Schedule New Viewing
    </Button>
  </DialogTrigger>
            <AddTaskModal
              open={addOpen}
              onOpenChange={setAddOpen}
              onSuccess={handleViewingCreated}
              defaultType="viewing" // Pre-select viewing
            />
          </Dialog>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder="Search by title or client..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filter} onValueChange={(v) => setFilter(v as any)}>
            <SelectTrigger className="w-full md:w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Viewings</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="past">Past</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="text-center py-16 text-muted-foreground">Loading viewings...</div>
        ) : filteredViewings.length === 0 ? (
          <Card className="p-16 text-center border-dashed">
            <CalendarDays className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-xl text-muted-foreground">
              {filter === 'upcoming' ? 'No upcoming viewings' : 'No viewings found'}
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredViewings.map((viewing) => (
              <Card key={viewing.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold">{viewing.title}</h3>
                      <Badge variant={isToday(new Date(viewing.dueDate)) ? 'default' : 'secondary'}>
                        {isToday(new Date(viewing.dueDate)) ? 'Today' : format(new Date(viewing.dueDate), 'PPP')}
                      </Badge>
                    </div>
                    <Badge variant={viewing.status === 'completed' ? 'outline' : 'default'}>
                      {viewing.status === 'completed' ? 'Done' : 'Scheduled'}
                    </Badge>
                  </div>

                  <div className="space-y-3 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{format(new Date(viewing.dueDate), 'p')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      <span>{viewing.clientName}</span>
                    </div>
                    {viewing.notes && (
                      <p className="text-xs italic pt-2 border-t">{viewing.notes}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewingsPage;
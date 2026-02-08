// src/pages/agent/ClientsPage.tsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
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

import { Plus, Edit3, Trash2, Phone, Mail, Search, MoreVertical, Users } from 'lucide-react';

import { AddClientModal } from './AddClientModal';
import { EditClientModal } from './EditClientModal';

interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  type: 'buyer' | 'seller';
  status: string;
  lastContact: string;
}

const ClientsPage: React.FC = () => {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [filteredClients, setFilteredClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'buyer' | 'seller'>('all');

  const [addOpen, setAddOpen] = useState(false);
  const [editClient, setEditClient] = useState<Client | null>(null);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/agent/clients', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        setClients(res.data.data);
        setFilteredClients(res.data.data);
      }
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to load clients', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'agent') fetchClients();
  }, [user]);

  // Search + Filter
  useEffect(() => {
    let filtered = clients;
    if (search) {
      filtered = filtered.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.includes(search) ||
        c.email.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (typeFilter !== 'all') {
      filtered = filtered.filter(c => c.type === typeFilter);
    }
    setFilteredClients(filtered);
  }, [search, typeFilter, clients]);

  const handleClientAdded = () => {
    fetchClients();
    toast({ title: 'Success', description: 'Client added!' });
  };

  const handleClientUpdated = () => {
    fetchClients();
    setEditClient(null);
    toast({ title: 'Updated', description: 'Client updated' });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this client permanently?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/agent/clients/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setClients(prev => prev.filter(c => c.id !== id));
      toast({ title: 'Deleted', description: 'Client removed' });
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to delete', variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold">My Clients</h1>
            <p className="text-muted-foreground mt-2">Manage your buyers and sellers effectively</p>
          </div>

          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button size="lg">
                <Plus className="w-5 h-5 mr-2" />
                Add New Client
              </Button>
            </DialogTrigger>
            <AddClientModal
              open={addOpen}
              onOpenChange={setAddOpen}
              onSuccess={handleClientAdded}
            />
          </Dialog>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder="Search by name, phone or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as any)}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Clients</SelectItem>
              <SelectItem value="buyer">Buyers Only</SelectItem>
              <SelectItem value="seller">Sellers Only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="text-center py-16">Loading clients...</div>
        ) : filteredClients.length === 0 ? (
          <Card className="p-16 text-center">
            <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-xl text-muted-foreground">No clients found</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClients.map((client) => (
              <Card key={client.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                        {client.name[0].toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{client.name}</h3>
                        <Badge variant={client.type === 'buyer' ? 'default' : 'secondary'}>
                          {client.type.charAt(0).toUpperCase() + client.type.slice(1)}
                        </Badge>
                      </div>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="w-5 h-5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setEditClient(client)}>
                          <Edit3 className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(client.id)}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="w-4 h-4" />
                      <span>{client.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="w-4 h-4" />
                      <span>{client.email}</span>
                    </div>
                    <div className="text-xs text-muted-foreground pt-2 border-t">
                      Last contact: {format(new Date(client.lastContact), 'PPP')}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editClient && (
        <EditClientModal
          client={editClient}
          open={!!editClient}
          onOpenChange={(open) => !open && setEditClient(null)}
          onSuccess={handleClientUpdated}
        />
      )}
    </div>
  );
};

export default ClientsPage;
// src/pages/MyProperties.tsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Home, Loader2, AlertCircle, Edit, Trash2, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import PropertyCard from '@/components/PropertyCard';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import axios from 'axios';

const MyProperties: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Sold Modal States
  const [soldModalOpen, setSoldModalOpen] = useState(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [finalPrice, setFinalPrice] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [soldLoading, setSoldLoading] = useState(false);

  // FETCH MY PROPERTIES - ROLE BASED (Agent + Seller)
  useEffect(() => {
    const fetchMyProperties = async () => {
      if (!user || !user.id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const token = localStorage.getItem('token');

        let fetchedProperties: any[] = [];

        if (user.role === 'agent') {
          // AGENT: Use dedicated dashboard endpoint (already working perfectly)
          const res = await axios.get('http://localhost:5000/api/agent/dashboard', {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (res.data.success && res.data.data.properties) {
            fetchedProperties = res.data.data.properties;
          }
        } else if (user.role === 'seller') {
          // SELLER: Fetch from /api/properties with agentId filter (same field used for seller)
          const res = await axios.get('http://localhost:5000/api/properties', {
            headers: { Authorization: `Bearer ${token}` },
            params: { agentId: user.id }, // Property model mein agentId hi use hota hai seller ke liye bhi
          });

          fetchedProperties = res.data.data || [];
        }

        // Map to standard format for PropertyCard
        const mapped = fetchedProperties.map((p: any) => ({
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
          agentId: p.agentId,
          agentName: user?.name || (user.role === 'seller' ? 'Seller' : 'Agent'),
          agentPhone: user?.phone || '',
        }));

        setProperties(mapped);
      } catch (err: any) {
        console.error('Failed to load my properties:', err);
        setError('Failed to load your properties. Please try again.');
        toast({
          title: 'Error',
          description: 'Could not fetch your listed properties',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchMyProperties();
  }, [user]);

  // DELETE HANDLER (Same as before)
  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this property?')) return;

    setDeletingId(id);
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/properties/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProperties(prev => prev.filter(p => p.id !== id));
      toast({ title: "Deleted", description: "Property removed successfully." });
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Failed to delete",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleEdit = (id: string) => {
    navigate(`/edit-property/${id}`);
  };

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="p-8 shadow-card">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-lg font-medium">Loading your properties...</p>
          </div>
        </Card>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="p-8 shadow-card bg-destructive/5">
          <div className="flex flex-col items-center gap-4 text-center">
            <AlertCircle className="w-10 h-10 text-destructive" />
            <p className="text-lg font-medium text-destructive">Failed to load properties</p>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button onClick={() => window.location.reload()} variant="outline">
              Try Again
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              My Properties
            </h1>
            <p className="text-lg text-muted-foreground mt-1">
              Manage and track all your listed properties ({properties.length})
            </p>
          </div>
          <Link to="/add-property">
            <Button className="btn-primary h-12 px-6 text-lg font-medium">
              <Plus className="w-5 h-5 mr-2" />
              Add Property
            </Button>
          </Link>
        </div>

        {/* Properties Grid */}
        {properties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {properties.map((property) => (
              <div
                key={property.id}
                className="relative flex flex-col min-h-[420px] bg-white rounded-lg shadow-card hover:shadow-elevated transition-shadow"
              >
                <div className="flex-1">
                  <PropertyCard property={property} />
                </div>

                {/* Action Buttons */}
                <div className="absolute top-3 right-3 flex gap-2 z-10">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="bg-white/95 backdrop-blur shadow-md hover:shadow-lg"
                    onClick={() => handleEdit(property.id)}
                    disabled={deletingId === property.id}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>

                  <Button
                    size="sm"
                    variant="destructive"
                    className="bg-red-500 text-white shadow-md hover:bg-red-600 hover:shadow-lg"
                    onClick={() => handleDelete(property.id)}
                    disabled={deletingId === property.id}
                  >
                    {deletingId === property.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>

                  {/* MARK AS SOLD BUTTON */}
                  {property.status === 'available' && (
                    <Button
                      size="sm"
                      variant="default"
                      className="bg-green-600 text-white shadow-md hover:bg-green-700"
                      onClick={() => {
                        setSelectedPropertyId(property.id);
                        setFinalPrice('');
                        setProofFile(null);
                        setSoldModalOpen(true);
                      }}
                    >
                      <TrendingUp className="w-4 h-4" />
                      <span className="hidden sm:inline ml-1">Apply for Sold</span>
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center shadow-card border-2 border-dashed border-border">
            <div className="max-w-md mx-auto">
              <Home className="w-16 h-16 mx-auto mb-6 text-muted-foreground" />
              <h3 className="text-2xl font-bold text-foreground mb-3">
                No properties listed yet
              </h3>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                Start building your real estate portfolio by adding your first property.
              </p>
              <Link to="/add-property">
                <Button className="btn-primary h-12 px-8 text-lg">
                  <Plus className="w-5 h-5 mr-2" />
                  Add Your First Property
                </Button>
              </Link>
            </div>
          </Card>
        )}
      </div>

      {/* Sold Modal - Same as before */}
      <Dialog open={soldModalOpen} onOpenChange={setSoldModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Apply for Property Sold Status</DialogTitle>
            <DialogDescription>
              Submit final sale price and proof. Admin will review before approval.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="finalPrice">Final Sold Price (PKR) *</Label>
              <Input
                id="finalPrice"
                type="number"
                placeholder="e.g. 25000000"
                value={finalPrice}
                onChange={(e) => setFinalPrice(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="proof">Upload Proof (Agreement/Receipt) *</Label>
              <Input
                id="proof"
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setProofFile(e.target.files?.[0] || null)}
              />
              {proofFile && (
                <p className="text-sm text-muted-foreground">
                  Selected: {proofFile.name}
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSoldModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (!finalPrice || !proofFile || !selectedPropertyId) {
                  toast({
                    title: "Error",
                    description: "Please fill all fields and upload proof",
                    variant: "destructive",
                  });
                  return;
                }

                setSoldLoading(true);
                try {
                  const formData = new FormData();
                  formData.append('finalPrice', finalPrice);
                  formData.append('proof', proofFile);

                  const token = localStorage.getItem('token');
                  await axios.post(
                    `http://localhost:5000/api/agent/properties/${selectedPropertyId}/sold`,
                    formData,
                    {
                      headers: {
                        Authorization: `Bearer ${token}`,
                      },
                    }
                  );

                  toast({
                    title: "Success",
                    description: "Request submitted! Waiting for admin approval.",
                  });
                  setSoldModalOpen(false);
                  window.location.reload();
                } catch (err: any) {
                  toast({
                    title: "Error",
                    description: err.response?.data?.message || "Failed to submit",
                    variant: "destructive",
                  });
                } finally {
                  setSoldLoading(false);
                }
              }}
              disabled={soldLoading}
            >
              {soldLoading ? 'Submitting...' : 'Submit Request'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MyProperties;